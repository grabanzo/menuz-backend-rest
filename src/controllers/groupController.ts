import { Request, Response } from 'express';
import { groupService } from '@/services/groupService';
import { CreateGroupRequest, UpdateGroupRequest, PaginationQuery } from '@/types';

export class GroupController {
  async createGroup(req: Request<unknown, unknown, CreateGroupRequest>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const group = await groupService.createGroup(req.user.id, req.body);
    res.status(201).json({
      message: 'Grupo creado exitosamente',
      group,
    });
  }

  async getPublicGroups(req: Request<unknown, unknown, unknown, PaginationQuery>, res: Response): Promise<void> {
    const result = await groupService.getPublicGroups(req.query);
    res.json(result);
  }

  async getMyGroup(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const group = await groupService.getMyGroup(req.user.id);
    res.json(group);
  }

  async updateMyGroup(req: Request<unknown, unknown, UpdateGroupRequest>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const group = await groupService.updateMyGroup(req.user.id, req.body);
    res.json({
      message: 'Grupo actualizado exitosamente',
      group,
    });
  }

  async deleteMyGroup(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const result = await groupService.deleteMyGroup(req.user.id);
    res.json(result);
  }
}

export const groupController = new GroupController();
