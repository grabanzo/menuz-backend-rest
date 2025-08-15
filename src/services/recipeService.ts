import prisma from '@/config/database';
import { 
  CreateRecipeRequest, 
  UpdateRecipeRequest, 
  RecipeWithGroup,
  PaginationQuery,
  PaginatedResponse,
  Ingredient 
} from '@/types';
import { NotFoundError, ForbiddenError } from '@/utils/errors';
import { Prisma } from '@prisma/client';

export class RecipeService {
  async createRecipe(userId: string, data: CreateRecipeRequest): Promise<RecipeWithGroup> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para crear recetas');
    }

    const recipe = await prisma.recipe.create({
      data: {
        name: data.name,
        description: data.description || null,
        instructions: data.instructions || null,
        ingredients: data.ingredients as unknown as Prisma.JsonArray,
        groupId: user.groupId,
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

    return {
      ...recipe,
      group: recipe.group,
      ingredients: recipe.ingredients as unknown as Ingredient[],
    };
  }

  async getGroupRecipes(userId: string, query: PaginationQuery): Promise<PaginatedResponse<RecipeWithGroup>> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para ver recetas');
    }

    const page = parseInt(query.page || '1');
    const limit = parseInt(query.limit || '20');
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const where = {
      groupId: user.groupId,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [rawRecipes, total] = await Promise.all([
      prisma.recipe.findMany({
        where,
        include: {
          group: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.recipe.count({ where }),
    ]);

    const recipes = rawRecipes.map(recipe => ({
      ...recipe,
      group: recipe.group,
      ingredients: recipe.ingredients as unknown as Ingredient[],
    }));

    return {
      data: recipes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getRecipeById(userId: string, recipeId: string): Promise<RecipeWithGroup> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para ver recetas');
    }

    const recipe = await prisma.recipe.findFirst({
      where: {
        id: recipeId,
        groupId: user.groupId,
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

    if (!recipe) {
      throw new NotFoundError('Receta no encontrada');
    }

    return {
      ...recipe,
      group: recipe.group,
      ingredients: recipe.ingredients as unknown as Ingredient[],
    };
  }

  async updateRecipe(userId: string, recipeId: string, data: UpdateRecipeRequest): Promise<RecipeWithGroup> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para actualizar recetas');
    }

    // Verificar que la receta pertenece al grupo del usuario
    const existingRecipe = await prisma.recipe.findFirst({
      where: {
        id: recipeId,
        groupId: user.groupId,
      },
    });

    if (!existingRecipe) {
      throw new NotFoundError('Receta no encontrada');
    }

    const updateData: Prisma.RecipeUpdateInput = {
      ...(data.name && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.instructions !== undefined && { instructions: data.instructions }),
      ...(data.ingredients && { ingredients: data.ingredients as unknown as Prisma.JsonArray }),
    };

    const recipe = await prisma.recipe.update({
      where: { id: recipeId },
      data: updateData,
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return {
      ...recipe,
      group: recipe.group,
      ingredients: recipe.ingredients as unknown as Ingredient[],
    };
  }

  async deleteRecipe(userId: string, recipeId: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para eliminar recetas');
    }

    // Verificar que la receta pertenece al grupo del usuario
    const existingRecipe = await prisma.recipe.findFirst({
      where: {
        id: recipeId,
        groupId: user.groupId,
      },
    });

    if (!existingRecipe) {
      throw new NotFoundError('Receta no encontrada');
    }

    await prisma.recipe.delete({
      where: { id: recipeId },
    });

    return {
      message: 'Receta eliminada exitosamente',
    };
  }
}

export const recipeService = new RecipeService();