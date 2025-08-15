import prisma from '@/config/database';
import { 
  CreateWeeklyMenuRequest, 
  UpdateMealRequest,
  WeeklyMenuWithDays,
  WeeklyMenuQuery,
  PaginatedResponse,
  MealWithRecipe,
  Ingredient
} from '@/types';
import { DayOfWeek, MealType } from '@prisma/client';
import { NotFoundError, ForbiddenError } from '@/utils/errors';

export class WeeklyMenuService {
  async createWeeklyMenu(userId: string, data: CreateWeeklyMenuRequest): Promise<WeeklyMenuWithDays> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para crear menús');
    }

    const startDate = new Date(data.startDate);
    
    // Crear el menú semanal con días y comidas
    const weeklyMenu = await prisma.$transaction(async (tx) => {
      // Crear menú semanal
      const menu = await tx.weeklyMenu.create({
        data: {
          name: data.name,
          startDate,
          groupId: user.groupId!,
        },
      });

      // Crear días de la semana
      const daysOfWeek = [
        DayOfWeek.MONDAY,
        DayOfWeek.TUESDAY,
        DayOfWeek.WEDNESDAY,
        DayOfWeek.THURSDAY,
        DayOfWeek.FRIDAY,
        DayOfWeek.SATURDAY,
        DayOfWeek.SUNDAY,
      ];

      const mealTypes = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER];

      for (let i = 0; i < daysOfWeek.length; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);

        const dayMenu = await tx.dayMenu.create({
          data: {
            dayOfWeek: daysOfWeek[i]!,
            date,
            weeklyMenuId: menu.id,
          },
        });

        // Crear comidas para cada día
        for (const mealType of mealTypes) {
          await tx.meal.create({
            data: {
              mealType,
              dayMenuId: dayMenu.id,
            },
          });
        }
      }

      // Retornar menú completo
      return tx.weeklyMenu.findUnique({
        where: { id: menu.id },
        include: {
          group: {
            select: {
              id: true,
              name: true,
            },
          },
          days: {
            include: {
              meals: {
                include: {
                  recipe: {
                    select: {
                      id: true,
                      name: true,
                      description: true,
                      ingredients: true,
                    },
                  },
                },
                orderBy: { mealType: 'asc' },
              },
            },
            orderBy: { dayOfWeek: 'asc' },
          },
        },
      });
    });

    if (!weeklyMenu) {
      throw new Error('Error creating weekly menu');
    }

    return {
      ...weeklyMenu,
      group: weeklyMenu.group,
      days: weeklyMenu.days.map(day => ({
        ...day,
        meals: day.meals.map(meal => ({
          ...meal,
          recipe: meal.recipe ? {
            ...meal.recipe,
            ingredients: meal.recipe.ingredients as unknown as Ingredient[],
          } : null,
        })),
      })),
    };
  }

  async getGroupWeeklyMenus(userId: string, query: WeeklyMenuQuery): Promise<PaginatedResponse<WeeklyMenuWithDays>> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para ver menús');
    }

    const page = parseInt(query.page || '1');
    const limit = parseInt(query.limit || '10');
    const skip = (page - 1) * limit;

    const where = {
      groupId: user.groupId,
      ...(query.isActive !== undefined && {
        isActive: query.isActive === 'true',
      }),
    };

    const [weeklyMenus, total] = await Promise.all([
      prisma.weeklyMenu.findMany({
        where,
        include: {
          group: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { startDate: 'desc' },
        skip,
        take: limit,
      }),
      prisma.weeklyMenu.count({ where }),
    ]);

    return {
      data: weeklyMenus as WeeklyMenuWithDays[],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getCurrentWeeklyMenu(userId: string): Promise<WeeklyMenuWithDays> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para ver menús');
    }

    const weeklyMenu = await prisma.weeklyMenu.findFirst({
      where: {
        groupId: user.groupId,
        isActive: true,
      },
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
        days: {
          include: {
            meals: {
              include: {
                recipe: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                    ingredients: true,
                  },
                },
              },
              orderBy: { mealType: 'asc' },
            },
          },
          orderBy: { dayOfWeek: 'asc' },
        },
      },
      orderBy: { startDate: 'desc' },
    });

    if (!weeklyMenu) {
      throw new NotFoundError('No hay menú semanal activo');
    }

    return {
      ...weeklyMenu,
      group: weeklyMenu.group,
      days: weeklyMenu.days.map(day => ({
        ...day,
        meals: day.meals.map(meal => ({
          ...meal,
          recipe: meal.recipe ? {
            ...meal.recipe,
            ingredients: meal.recipe.ingredients as unknown as Ingredient[],
          } : null,
        })),
      })),
    };
  }

  async getWeeklyMenuById(userId: string, menuId: string): Promise<WeeklyMenuWithDays> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para ver menús');
    }

    const weeklyMenu = await prisma.weeklyMenu.findFirst({
      where: {
        id: menuId,
        groupId: user.groupId,
      },
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
        days: {
          include: {
            meals: {
              include: {
                recipe: {
                  select: {
                    id: true,
                    name: true,
                    description: true,
                    ingredients: true,
                  },
                },
              },
              orderBy: { mealType: 'asc' },
            },
          },
          orderBy: { dayOfWeek: 'asc' },
        },
      },
    });

    if (!weeklyMenu) {
      throw new NotFoundError('Menú semanal no encontrado');
    }

    return {
      ...weeklyMenu,
      group: weeklyMenu.group,
      days: weeklyMenu.days.map(day => ({
        ...day,
        meals: day.meals.map(meal => ({
          ...meal,
          recipe: meal.recipe ? {
            ...meal.recipe,
            ingredients: meal.recipe.ingredients as unknown as Ingredient[],
          } : null,
        })),
      })),
    };
  }

  async deleteWeeklyMenu(userId: string, menuId: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para eliminar menús');
    }

    // Verificar que el menú pertenece al grupo del usuario
    const existingMenu = await prisma.weeklyMenu.findFirst({
      where: {
        id: menuId,
        groupId: user.groupId,
      },
    });

    if (!existingMenu) {
      throw new NotFoundError('Menú semanal no encontrado');
    }

    await prisma.weeklyMenu.delete({
      where: { id: menuId },
    });

    return {
      message: 'Menú semanal eliminado exitosamente',
    };
  }

  async toggleMenuActive(userId: string, menuId: string): Promise<WeeklyMenuWithDays> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para activar menús');
    }

    const existingMenu = await prisma.weeklyMenu.findFirst({
      where: {
        id: menuId,
        groupId: user.groupId,
      },
    });

    if (!existingMenu) {
      throw new NotFoundError('Menú semanal no encontrado');
    }

    const updatedMenu = await prisma.$transaction(async (tx) => {
      if (!existingMenu.isActive) {
        // Si se está activando este menú, desactivar todos los otros del grupo
        await tx.weeklyMenu.updateMany({
          where: {
            groupId: user.groupId!,
            isActive: true,
          },
          data: {
            isActive: false,
          },
        });
      }

      // Toggle el estado del menú actual
      return tx.weeklyMenu.update({
        where: { id: menuId },
        data: { isActive: !existingMenu.isActive },
        include: {
          group: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    });

    return updatedMenu as WeeklyMenuWithDays;
  }

  async updateMeal(
    userId: string, 
    weeklyMenuId: string, 
    dayId: string, 
    mealId: string, 
    data: UpdateMealRequest
  ): Promise<MealWithRecipe> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('Debes pertenecer a un grupo para actualizar comidas');
    }

    // Verificar que el menú semanal pertenece al grupo
    const weeklyMenu = await prisma.weeklyMenu.findFirst({
      where: {
        id: weeklyMenuId,
        groupId: user.groupId,
      },
    });

    if (!weeklyMenu) {
      throw new NotFoundError('Menú semanal no encontrado');
    }

    // Verificar que el día pertenece al menú
    const dayMenu = await prisma.dayMenu.findFirst({
      where: {
        id: dayId,
        weeklyMenuId: weeklyMenuId,
      },
    });

    if (!dayMenu) {
      throw new NotFoundError('Día del menú no encontrado');
    }

    // Si se especifica una receta, verificar que pertenece al grupo
    if (data.recipeId) {
      const recipe = await prisma.recipe.findFirst({
        where: {
          id: data.recipeId,
          groupId: user.groupId,
        },
      });

      if (!recipe) {
        throw new NotFoundError('Receta no encontrada');
      }
    }

    // Preparar datos de actualización
    const updateData: any = {};
    if (data.recipeId !== undefined) {
      updateData.recipeId = data.recipeId;
    }
    if (data.notes !== undefined) {
      updateData.notes = data.notes;
    }

    // Actualizar la comida
    const meal = await prisma.meal.update({
      where: {
        id: mealId,
        dayMenuId: dayId,
      },
      data: updateData,
      include: {
        recipe: {
          select: {
            id: true,
            name: true,
            description: true,
            ingredients: true,
          },
        },
      },
    });

    return {
      ...meal,
      recipe: meal.recipe ? {
        ...meal.recipe,
        ingredients: meal.recipe.ingredients as unknown as Ingredient[],
      } : null,
    };
  }
}

export const weeklyMenuService = new WeeklyMenuService();