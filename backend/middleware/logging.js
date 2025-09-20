const fs = require("fs");
const path = require("path");

// Log file path
const logFilePath = path.join(__dirname, "../logs/server.log");

// Ensure logs directory exists
if (!fs.existsSync(path.dirname(logFilePath))) {
  fs.mkdirSync(path.dirname(logFilePath));
}

// Utility function to append logs to a file
function writeLog(data) {
  const logLine = `${new Date().toISOString()} - ${JSON.stringify(data)}\n`;
  fs.appendFile(logFilePath, logLine, (err) => {
    if (err) {
      // fallback: write to stderr if file write fails
      process.stderr.write("Logging error: " + err + "\n");
    }
  });
}

// Middleware function
function logger(req, res, next) {
  const start = Date.now();

  // Capture response finish event
  res.on("finish", () => {
    const duration = Date.now() - start;

    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: duration,
      ip: req.ip,
      userAgent: req.get("User-Agent"),
    };

    writeLog(logData);
  });

  next();
}

module.exports = logger;
