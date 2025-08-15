import { Request, Response } from 'express';
import { recipeService } from '@/services/recipeService';
import { CreateRecipeRequest, UpdateRecipeRequest, PaginationQuery } from '@/types';

export class RecipeController {
  async createRecipe(req: Request<unknown, unknown, CreateRecipeRequest>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const recipe = await recipeService.createRecipe(req.user.id, req.body);
    res.status(201).json(recipe);
  }

  async getRecipes(req: Request<unknown, unknown, unknown, PaginationQuery>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const result = await recipeService.getGroupRecipes(req.user.id, req.query);
    res.json(result);
  }

  async getRecipeById(req: Request<{ id: string }>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const recipe = await recipeService.getRecipeById(req.user.id, req.params.id);
    res.json(recipe);
  }

  async updateRecipe(req: Request<{ id: string }, unknown, UpdateRecipeRequest>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const recipe = await recipeService.updateRecipe(req.user.id, req.params.id, req.body);
    res.json(recipe);
  }

  async deleteRecipe(req: Request<{ id: string }>, res: Response): Promise<void> {
    if (!req.user) {
      throw new Error('Usuario no autenticado');
    }

    const result = await recipeService.deleteRecipe(req.user.id, req.params.id);
    res.json(result);
  }
}

export const recipeController = new RecipeController();
