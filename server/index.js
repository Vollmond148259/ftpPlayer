const express = require("express");
const cors = require("cors");
const path = require("path");
const ftpRoutes = require("./routes/ftp");
const videoRoutes = require("./routes/video");

const app = express();
const PORT = process.env.PORT || 5001;

// CORS configuration
const isDevelopment = process.env.NODE_ENV !== "production";

const corsOptions = {
  origin: function (origin, callback) {
    // In development, allow all origins
    if (isDevelopment) {
      return callback(null, true);
    }

    // In production, check against allowed origins
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3001",
    ];

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Range",
    "Accept",
    "Origin",
    "X-Requested-With",
  ],
  exposedHeaders: [
    "Content-Range",
    "Accept-Ranges",
    "Content-Length",
    "Content-Type",
  ],
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

// Handle preflight requests
app.options("*", cors(corsOptions));

// Logging middleware for debugging
app.use((req, res, next) => {
  console.log(
    `${req.method} ${req.path} - Origin: ${req.headers.origin || "none"}`
  );
  next();
});

app.use(express.json());

// API routes
app.use("/api/ftp", ftpRoutes);
app.use("/api/video", videoRoutes);

// Serve static files from React app in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/build")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/build", "index.html"));
  });
}

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `\n❌ Port ${PORT} is already in use.\n` +
        `Please either:\n` +
        `  1. Stop the process using port ${PORT}:\n` +
        `     lsof -ti:${PORT} | xargs kill -9\n` +
        `  2. Or use a different port:\n` +
        `     PORT=5001 npm start\n`
    );
    process.exit(1);
  } else {
    console.error("Server error:", error);
    process.exit(1);
  }
});
