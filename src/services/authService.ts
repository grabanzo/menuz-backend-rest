import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '@/config/database';
import config from '@/config';
import { 
  RegisterRequest, 
  LoginRequest, 
  AuthResponse, 
  RefreshResponse, 
  JWTPayload,
  AuthTokens,
  UserWithGroup
} from '@/types';
import { AppError, ConflictError, UnauthorizedError } from '@/utils/errors';

export class AuthService {
  private generateTokens(userId: string, email: string): AuthTokens {
    const accessToken = jwt.sign(
      { userId, email } as Record<string, unknown>,
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn } as jwt.SignOptions
    );

    const refreshToken = jwt.sign(
      { userId, email } as Record<string, unknown>,
      config.jwtRefreshSecret,
      { expiresIn: config.jwtRefreshExpiresIn } as jwt.SignOptions
    );

    return { accessToken, refreshToken };
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictError('El email ya está registrado');
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(data.password, 12);

    // Crear usuario
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name || null,
        lastLoginAt: new Date(),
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

    // Generar tokens
    const tokens = this.generateTokens(user.id, user.email);

    // Guardar refresh token
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: tokens.refreshToken },
    });

    return {
      user,
      tokens,
      message: 'Usuario registrado exitosamente',
    };
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    // Buscar usuario
    const user = await prisma.user.findUnique({
      where: { email: data.email },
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
      throw new UnauthorizedError('Credenciales inválidas');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Usuario inactivo');
    }

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    // Generar tokens
    const tokens = this.generateTokens(user.id, user.email);

    // Actualizar último login y refresh token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        refreshToken: tokens.refreshToken,
      },
    });

    return {
      user,
      tokens,
      message: 'Login exitoso',
    };
  }

  async refreshToken(refreshToken: string): Promise<RefreshResponse> {
    try {
      // Verificar refresh token
      const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret) as JWTPayload;

      // Buscar usuario y verificar que el refresh token coincida
      const user = await prisma.user.findFirst({
        where: {
          id: decoded.userId,
          refreshToken,
          isActive: true,
        },
      });

      if (!user) {
        throw new UnauthorizedError('Refresh token inválido');
      }

      // Generar nuevo access token
      const accessToken = jwt.sign(
        { userId: user.id, email: user.email } as Record<string, unknown>,
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn } as jwt.SignOptions
      );

      return {
        accessToken,
        message: 'Token renovado exitosamente',
      };
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new UnauthorizedError('Refresh token inválido');
      }
      throw error;
    }
  }

  async logout(userId: string): Promise<{ message: string }> {
    // Invalidar refresh token
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });

    return {
      message: 'Logout exitoso',
    };
  }

  async getProfile(userId: string): Promise<UserWithGroup> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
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
      throw new AppError('Usuario no encontrado', 404);
    }

    return user;
  }
}

export const authService = new AuthService();
