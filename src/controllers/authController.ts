import { Request, Response } from 'express';
import { authService } from '@/services/authService';
import { RegisterRequest, LoginRequest, RefreshTokenRequest } from '@/types';

export class AuthController {
  async register(req: Request<unknown, unknown, RegisterRequest>, res: Response): Promise<void> {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  }

  async login(req: Request<unknown, unknown, LoginRequest>, res: Response): Promise<void> {
    const result = await authService.login(req.body);
    res.json(result);
  }

  async refreshToken(req: Request<unknown, unknown, RefreshTokenRequest>, res: Response): Promise<void> {
    const result = await authService.refreshToken(req.body.refreshToken);
    res.json(result);
  }

  async logout(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }
    
    const result = await authService.logout(req.user.id);
    res.json(result);
  }

  async getProfile(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const user = await authService.getProfile(req.user.id);
    res.json({ user });
  }
}

export const authController = new AuthController();
