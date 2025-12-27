const express = require("express");
const router = express.Router();
const { Client } = require("basic-ftp");

// Store active FTP connections
const connections = new Map();
// Store operation queues for each connection to prevent parallel operations
const operationQueues = new Map();

// Helper function to execute operations sequentially for a client
async function executeSequentially(key, operation) {
  // Get or create queue for this connection
  if (!operationQueues.has(key)) {
    operationQueues.set(key, Promise.resolve());
  }

  // Chain the new operation to the queue
  const queue = operationQueues.get(key);
  const newQueue = queue.then(async () => {
    try {
      return await operation();
    } catch (error) {
      // If client is closed, remove it from connections
      if (error.message && error.message.includes("closed")) {
        connections.delete(key);
        operationQueues.delete(key);
      }
      throw error;
    }
  });

  operationQueues.set(key, newQueue);
  return newQueue;
}

// Helper function to get or create FTP connection
async function getFtpConnection(config) {
  const key = `${config.host}:${config.port}:${config.user}`;

  if (connections.has(key)) {
    const client = connections.get(key);
    // Check if client is still open
    if (!client.closed) {
      return client;
    } else {
      // Remove closed client
      connections.delete(key);
      operationQueues.delete(key);
    }
  }

  const client = new Client();
  client.ftp.verbose = true;

  try {
    // basic-ftp automatically sends AUTH TLS when secure === true
    // secure: true -> explicit FTPS (AUTH TLS on port 21)
    // secure: "implicit" -> implicit FTPS (port 990)
    // secure: false -> no encryption
    const secureOption =
      config.secure === "implicit" ? "implicit" : Boolean(config.secure);

    await client.access({
      host: config.host,
      port: config.port || 21,
      user: config.user,
      password: config.password,
      secure: secureOption,
      secureOptions: {
        rejectUnauthorized: false, // Allow self-signed certificates
      },
    });

    connections.set(key, client);
    // Initialize queue for this connection
    operationQueues.set(key, Promise.resolve());
    return client;
  } catch (error) {
    throw new Error(`FTP connection failed: ${error.message}`);
  }
}

// Connect to FTP server
router.post("/connect", async (req, res) => {
  try {
    const { host, port, user, password, secure } = req.body;

    if (!host || !user || !password) {
      return res
        .status(400)
        .json({ error: "Missing required FTP credentials" });
    }

    const key = `${host}:${port || 21}:${user}`;

    await executeSequentially(key, async () => {
      await getFtpConnection({
        host,
        port,
        user,
        password,
        secure,
      });
    });

    res.json({
      success: true,
      message: "Connected to FTP server",
      host,
      port: port || 21,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// List directory contents
router.post("/list", async (req, res) => {
  try {
    const { host, port, user, password, secure, path: dirPath } = req.body;

    const key = `${host}:${port || 21}:${user}`;
    const pathToUse = dirPath || "/";

    const files = await executeSequentially(key, async () => {
      const client = await getFtpConnection({
        host,
        port,
        user,
        password,
        secure,
      });
      return await client.list(pathToUse);
    });

    const fileList = files.map((file) => ({
      name: file.name,
      type: file.type === 1 ? "file" : "directory",
      size: file.size,
      date: file.rawModifiedAt,
      path: pathToUse === "/" ? `/${file.name}` : `${pathToUse}/${file.name}`,
    }));

    res.json({ files: fileList, path: pathToUse });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get file info
router.post("/info", async (req, res) => {
  try {
    const { host, port, user, password, secure, path: filePath } = req.body;

    if (!filePath) {
      return res.status(400).json({ error: "File path is required" });
    }

    const key = `${host}:${port || 21}:${user}`;

    const size = await executeSequentially(key, async () => {
      const client = await getFtpConnection({
        host,
        port,
        user,
        password,
        secure,
      });
      return await client.size(filePath);
    });

    res.json({
      path: filePath,
      size,
      exists: size !== undefined,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
