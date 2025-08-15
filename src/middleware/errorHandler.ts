import { Request, Response, NextFunction } from 'express';
import { AppError } from '@/utils/errors';
import config from '@/config';

interface ErrorResponse {
  error: string;
  message: string;
  stack?: string;
}

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Si ya se envió la respuesta, delegar al manejador por defecto de Express
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = 500;
  let message = 'Error interno del servidor';

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  }

  // Errores específicos de Prisma
  if (error.name === 'PrismaClientKnownRequestError') {
    const prismaError = error as any;
    switch (prismaError.code) {
      case 'P2002':
        statusCode = 409;
        message = 'Ya existe un registro con estos datos únicos';
        break;
      case 'P2025':
        statusCode = 404;
        message = 'Registro no encontrado';
        break;
      case 'P2003':
        statusCode = 400;
        message = 'Referencia inválida';
        break;
      default:
        statusCode = 400;
        message = 'Error de base de datos';
    }
  }

  // Errores de validación de Joi
  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = error.message;
  }

  const errorResponse: ErrorResponse = {
    error: error.name || 'Error',
    message,
  };

  // Incluir stack trace solo en desarrollo
  if (config.nodeEnv === 'development') {
    if (error.stack) {
      errorResponse.stack = error.stack;
    }
    console.error('🚨 Error:', error);
  }

  res.status(statusCode).json(errorResponse);
};

export const notFoundHandler = (
  req: Request,
  res: Response
): void => {
  res.status(404).json({
    error: 'NotFound',
    message: `Ruta ${req.method} ${req.path} no encontrada`,
  });
};
