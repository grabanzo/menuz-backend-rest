import { Request, Response } from 'express';
import { userService } from '@/services/userService';
import { UpdateUserRequest, JoinGroupRequest } from '@/types';

export class UserController {
  async getMe(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    res.json(req.user);
  }

  async updateMe(req: Request<unknown, unknown, UpdateUserRequest>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const user = await userService.updateProfile(req.user.id, req.body);
    res.json(user);
  }

  async joinGroup(req: Request<unknown, unknown, JoinGroupRequest>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const user = await userService.joinGroup(req.user.id, req.body);
    res.json({
      message: 'Te has unido al grupo exitosamente',
      user,
    });
  }

  async leaveGroup(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const user = await userService.leaveGroup(req.user.id);
    res.json({
      message: 'Has salido del grupo exitosamente',
      user,
    });
  }
}

export const userController = new UserController();
