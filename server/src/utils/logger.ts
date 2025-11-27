import winston from 'winston';

const { combine, timestamp, errors, json, colorize, simple } = winston.format;

// 创建 logger 实例
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    errors({ stack: true }),
    timestamp(),
    json()
  ),
  defaultMeta: { service: 'cloudpoints-backend' },
  transports: [
    // 错误日志文件
    new winston.transports.File({ 
      filename: 'logs/error.log', 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // 所有日志文件
    new winston.transports.File({ 
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// 在非生产环境下，同时输出到控制台
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: combine(
      colorize(),
      simple()
    )
  }));
}

// 在生产环境下，也添加控制台输出但格式化为 JSON
if (process.env.NODE_ENV === 'production') {
  logger.add(new winston.transports.Console({
    format: combine(
      timestamp(),
      json()
    )
  }));
}
