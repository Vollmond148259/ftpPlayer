const express = require("express");
const router = express.Router();
const { Client } = require("basic-ftp");
const { Transform } = require("stream");

// Store active FTP connections
const connections = new Map();

async function getFtpConnection(config) {
  const key = `${config.host}:${config.port}:${config.user}`;

  if (connections.has(key)) {
    return connections.get(key);
  }

  const client = new Client();
  client.ftp.verbose = true;

  try {
    await client.access({
      host: config.host,
      port: config.port || 21,
      user: config.user,
      password: config.password,
      secure: config.secure || false,
    });

    connections.set(key, client);
    return client;
  } catch (error) {
    throw new Error(`FTP connection failed: ${error.message}`);
  }
}

// Stream video file from FTP
router.get("/stream", async (req, res) => {
  let client;
  try {
    const { host, port, user, password, secure, path: filePath } = req.query;

    if (!filePath || !host || !user || !password) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    // Create a separate connection for streaming to avoid blocking other operations
    const streamClient = new Client();
    streamClient.ftp.verbose = true;

    const secureOption =
      secure === "true" ? true : secure === "implicit" ? "implicit" : false;

    await streamClient.access({
      host,
      port: parseInt(port) || 21,
      user,
      password,
      secure: secureOption,
      secureOptions: {
        rejectUnauthorized: false,
      },
    });

    const fileSize = await streamClient.size(filePath);

    if (fileSize === undefined || fileSize === null) {
      return res.status(404).json({ error: "File not found" });
    }

    // Parse range header for partial content support
    const range = req.headers.range;
    let start = 0;
    let end = fileSize - 1;

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      start = parseInt(parts[0], 10);
      end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    }

    const chunkSize = end - start + 1;

    // Determine content type based on file extension
    const getContentType = (filename) => {
      const ext = filename.toLowerCase().split(".").pop();
      const types = {
        mp4: "video/mp4",
        avi: "video/x-msvideo",
        mov: "video/quicktime",
        mkv: "video/x-matroska",
        webm: "video/webm",
        flv: "video/x-flv",
        wmv: "video/x-ms-wmv",
        m4v: "video/mp4",
      };
      return types[ext] || "video/mp4";
    };

    const contentType = getContentType(filePath);

    // Set headers for video streaming
    const headers = {
      "Accept-Ranges": "bytes",
      "Content-Length": chunkSize,
      "Content-Type": contentType,
      "Cache-Control": "no-cache",
    };

    // Add Content-Range header only for partial content (206)
    if (range) {
      headers["Content-Range"] = `bytes ${start}-${end}/${fileSize}`;
    }

    res.writeHead(range ? 206 : 200, headers);

    // Create a transform stream that limits output to the requested byte range
    let bytesWritten = 0;
    const maxBytes = chunkSize;

    const rangeLimiter = new Transform({
      transform(chunk, encoding, callback) {
        const remaining = maxBytes - bytesWritten;

        if (remaining <= 0) {
          callback(); // No more data needed
          return;
        }

        if (chunk.length <= remaining) {
          bytesWritten += chunk.length;
          callback(null, chunk);
        } else {
          const slice = chunk.slice(0, remaining);
          bytesWritten += remaining;
          callback(null, slice);
        }
      },
    });

    rangeLimiter.pipe(res);

    rangeLimiter.on("error", (err) => {
      console.error("Transform stream error:", err);
      if (!res.headersSent || res.writable) {
        res.end();
      }
    });

    res.on("close", () => {
      rangeLimiter.destroy();
    });

    // Download file from FTP
    // Note: basic-ftp downloadTo doesn't support start parameter
    // We need to skip bytes manually if start > 0
    try {
      if (start === 0) {
        // Download from beginning - pipe directly to rangeLimiter
        await streamClient.downloadTo(rangeLimiter, filePath);
      } else {
        // For range requests, create a skip transform to ignore the first 'start' bytes
        let bytesSkipped = 0;
        const skipTransform = new Transform({
          transform(chunk, encoding, callback) {
            if (bytesSkipped < start) {
              const remainingToSkip = start - bytesSkipped;
              if (chunk.length <= remainingToSkip) {
                bytesSkipped += chunk.length;
                callback(); // Skip this entire chunk
                return;
              } else {
                // Skip part of chunk, pass the rest to rangeLimiter
                bytesSkipped = start;
                const remaining = chunk.slice(remainingToSkip);
                callback(null, remaining);
                return;
              }
            }
            // All bytes skipped, now pass data through
            callback(null, chunk);
          },
        });

        skipTransform.pipe(rangeLimiter);
        await streamClient.downloadTo(skipTransform, filePath);
      }
    } catch (downloadError) {
      console.error("Download error:", downloadError);
      if (!res.headersSent || res.writable) {
        res.end();
      }
    } finally {
      // Close the streaming connection when done
      streamClient.close();
    }
  } catch (error) {
    console.error("Streaming error:", error);
    if (typeof streamClient !== "undefined" && !streamClient.closed) {
      streamClient.close();
    }
    if (!res.headersSent) {
      res.status(500).json({ error: error.message });
    } else {
      res.end();
    }
  }
});

// Get video file as download (for smaller files or fallback)
router.post("/download", async (req, res) => {
  let downloadClient;
  try {
    const { host, port, user, password, secure, path: filePath } = req.body;

    if (!filePath) {
      return res.status(400).json({ error: "File path is required" });
    }

    // Create a separate connection for download to avoid blocking other operations
    downloadClient = new Client();
    downloadClient.ftp.verbose = true;

    const secureOption =
      secure === true
        ? true
        : secure === "implicit"
        ? "implicit"
        : Boolean(secure);

    await downloadClient.access({
      host,
      port: port || 21,
      user,
      password,
      secure: secureOption,
      secureOptions: {
        rejectUnauthorized: false,
      },
    });

    const fileSize = await downloadClient.size(filePath);

    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Length", fileSize);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${filePath.split("/").pop()}"`
    );

    await downloadClient.downloadTo(res, filePath);
  } catch (error) {
    res.status(500).json({ error: error.message });
  } finally {
    if (downloadClient && !downloadClient.closed) {
      downloadClient.close();
    }
  }
});

module.exports = router;
