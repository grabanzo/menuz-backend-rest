import { Request, Response } from 'express';
import { weeklyMenuService } from '@/services/weeklyMenuService';
import { 
  CreateWeeklyMenuRequest, 
  UpdateMealRequest, 
  WeeklyMenuQuery 
} from '@/types';

interface WeeklyMenuParams {
  weeklyMenuId: string;
  dayId: string;
  mealId: string;
}

export class WeeklyMenuController {
  async createWeeklyMenu(req: Request<unknown, unknown, CreateWeeklyMenuRequest>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const weeklyMenu = await weeklyMenuService.createWeeklyMenu(req.user.id, req.body);
    res.status(201).json(weeklyMenu);
  }

  async getWeeklyMenus(req: Request<unknown, unknown, unknown, WeeklyMenuQuery>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const result = await weeklyMenuService.getGroupWeeklyMenus(req.user.id, req.query);
    res.json(result);
  }

  async getCurrentWeeklyMenu(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const weeklyMenu = await weeklyMenuService.getCurrentWeeklyMenu(req.user.id);
    res.json(weeklyMenu);
  }

  async getWeeklyMenuById(req: Request<{ id: string }>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const weeklyMenu = await weeklyMenuService.getWeeklyMenuById(req.user.id, req.params.id);
    res.json(weeklyMenu);
  }

  async deleteWeeklyMenu(req: Request<{ id: string }>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const result = await weeklyMenuService.deleteWeeklyMenu(req.user.id, req.params.id);
    res.json(result);
  }

  async toggleActive(req: Request<{ id: string }>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const weeklyMenu = await weeklyMenuService.toggleMenuActive(req.user.id, req.params.id);
    res.json({
      message: `Menú semanal ${weeklyMenu.isActive ? 'activado' : 'desactivado'} exitosamente`,
      weeklyMenu,
    });
  }

  async updateMeal(req: Request<WeeklyMenuParams, unknown, UpdateMealRequest>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const { weeklyMenuId, dayId, mealId } = req.params;
    const meal = await weeklyMenuService.updateMeal(
      req.user.id,
      weeklyMenuId,
      dayId,
      mealId,
      req.body
    );

    res.json({
      message: 'Comida actualizada exitosamente',
      meal,
    });
  }
}

export const weeklyMenuController = new WeeklyMenuController();
