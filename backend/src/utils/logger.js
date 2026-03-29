const fs = require('fs');
const path = require('path');
const winston = require('winston');

const isServerlessRuntime = Boolean(
  process.env.VERCEL ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.NOW_REGION ||
  process.env.VERCEL_ENV
);

// File logging is only allowed in local non-production runs.
const useFileLogging = (
  process.env.LOG_TO_FILES === 'true' &&
  process.env.NODE_ENV !== 'production' &&
  !isServerlessRuntime
);

const transports = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  })
];

if (useFileLogging) {
  try {
    const logDir = path.resolve(process.cwd(), 'logs');
    fs.mkdirSync(logDir, { recursive: true });

    transports.push(
      new winston.transports.File({
        filename: path.join(logDir, 'error.log'),
        level: 'error'
      }),
      new winston.transports.File({
        filename: path.join(logDir, 'combined.log')
      })
    );
  } catch (error) {
    transports.push(
      new winston.transports.Console({
        level: 'warn',
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.simple()
        )
      })
    );
    // Do not crash app startup because local file logging is unavailable.
    console.warn('File logging disabled because log directory is unavailable:', error.message);
  }
}

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'kyorime-backend' },
  transports
});

module.exports = logger;
