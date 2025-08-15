import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '@/config/database';
import config from '@/config';
import { JWTPayload, UserWithGroup } from '@/types';
import { AppError } from '@/utils/errors';

// Extender el Request type para incluir user
declare global {
  namespace Express {
    interface Request {
      user?: UserWithGroup;
    }
  }
}

export const authenticateToken = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw new AppError('Token de acceso requerido', 401);
    }

    // Verificar token
    const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;

    // Buscar usuario en la base de datos
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.userId,
      },
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError('Usuario no encontrado', 401);
    }

    if (!user.isActive) {
      throw new AppError('Usuario inactivo', 401);
    }

    // Agregar usuario al request
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Token inválido', 401));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new AppError('Token expirado', 401));
    } else {
      next(error);
    }
  }
};

export const requireGroup = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user?.group) {
    throw new AppError('Debes pertenecer a un grupo para acceder a este recurso', 403);
  }
  next();
};

export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;
      
      const user = await prisma.user.findUnique({
        where: {
          id: decoded.userId,
        },
        include: {
          group: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (user && user.isActive) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Si hay error en auth opcional, simplemente continúa sin usuario
    next();
  }
};
