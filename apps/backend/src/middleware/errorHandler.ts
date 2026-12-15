import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors';
import { ApiResponse } from '../types';
import env from '../config/env';

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error('Error:', error);

  let statusCode = 500;
  let code = 'INTERNAL_SERVER_ERROR';
  let message = 'An unexpected error occurred';

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;

    if (error instanceof ValidationError) {
      const response: ApiResponse = {
        success: false,
        error: {
          code,
          message,
        },
      };
      // Attach validation errors to response
      (response as any).errors = error.errors;
      return res.status(statusCode).json(response);
    }
  } else if (error instanceof SyntaxError && 'body' in error) {
    statusCode = 400;
    code = 'BAD_REQUEST';
    message = 'Invalid request body';
  }

  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message,
    },
  };

  // Log full error stack in development
  if (env.NODE_ENV === 'development') {
    console.error(error.stack);
  }

  res.status(statusCode).json(response);
}

export function notFoundHandler(req: Request, res: Response) {
  const response: ApiResponse = {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  };
  res.status(404).json(response);
}
