import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(message, statusCode = 400, code = 'BAD_REQUEST', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`,
    code: 'NOT_FOUND',
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      error: messages.join('; ') || 'Validation failed',
      code: 'VALIDATION_ERROR',
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid identifier format.',
      code: 'INVALID_ID',
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      error: 'A record with this unique value already exists.',
      code: 'DUPLICATE_RECORD',
    });
  }

  const statusCode = err.statusCode || 500;
  console.error('[Error]', statusCode, err.message);
  if (env.nodeEnv === 'development' && statusCode >= 500) {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    error:
      statusCode >= 500
        ? 'An unexpected server error occurred.'
        : err.message || 'Request failed',
    code: err.code || 'INTERNAL_ERROR',
  });
}
