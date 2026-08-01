import winston from "winston";

const { combine, timestamp, printf, json } = winston.format;

// Custom format for human-readable console output (Development)
const devLogFormat = printf(({ level, message, timestamp, ...meta }) => {
  const metadata =
    Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta, null, 2)}` : "";

  return `${timestamp} [${level}]: ${message}${metadata}`;
});

// Determine environment
const isProduction = process.env.NODE_ENV === "production";

// Define transports dynamically based on the environment
const transports = [];

if (isProduction) {
  // Production: Log to files
  transports.push(
    new winston.transports.File({ 
      filename: "logs/error.log", 
      level: "error" 
    }),
    new winston.transports.File({ 
      filename: "logs/combined.log" 
    })
  );
} else {
  // Development: Log to console with colors
  transports.push(
    new winston.transports.Console({
      format: combine(
        winston.format.colorize(),
        timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        devLogFormat
      ),
    })
  );
}

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    isProduction ? json() : devLogFormat
  ),
  transports,
});

export default logger;