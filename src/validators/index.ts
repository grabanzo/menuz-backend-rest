import Joi from 'joi';

// Esquemas comunes
const ingredientSchema = Joi.object({
  name: Joi.string().trim().min(1).required(),
  quantity: Joi.string().trim().min(1).required(),
  unit: Joi.string().trim().min(1).required(),
  notes: Joi.string().trim().optional(),
});

const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().optional(),
});

// Esquemas de autenticación
export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  name: Joi.string().trim().min(1).max(100).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(1).required(),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

// Esquemas de usuario
export const updateUserSchema = Joi.object({
  email: Joi.string().email().optional(),
  name: Joi.string().trim().min(1).max(100).optional(),
}).min(1);

export const joinGroupSchema = Joi.object({
  groupId: Joi.string().required(),
});

// Esquemas de grupo
export const createGroupSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
});

export const updateGroupSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).optional(),
}).min(1);

export const groupsQuerySchema = paginationSchema.keys({
  limit: Joi.number().integer().min(1).max(50).default(10),
});

// Esquemas de recetas
export const createRecipeSchema = Joi.object({
  name: Joi.string().trim().min(1).max(200).required(),
  description: Joi.string().trim().max(1000).optional(),
  instructions: Joi.string().trim().max(5000).optional(),
  ingredients: Joi.array()
    .items(ingredientSchema)
    .min(1)
    .max(50)
    .required(),
});

export const updateRecipeSchema = Joi.object({
  name: Joi.string().trim().min(1).max(200).optional(),
  description: Joi.string().trim().max(1000).optional(),
  instructions: Joi.string().trim().max(5000).optional(),
  ingredients: Joi.array()
    .items(ingredientSchema)
    .min(1)
    .max(50)
    .optional(),
}).min(1);

export const recipesQuerySchema = paginationSchema.keys({
  limit: Joi.number().integer().min(1).max(100).default(20),
});

// Esquemas de menús semanales
export const createWeeklyMenuSchema = Joi.object({
  name: Joi.string().trim().min(1).max(200).required(),
  startDate: Joi.string().isoDate().required(),
});

export const weeklyMenusQuerySchema = paginationSchema.keys({
  limit: Joi.number().integer().min(1).max(50).default(10),
  isActive: Joi.boolean().optional(),
});

export const updateMealSchema = Joi.object({
  recipeId: Joi.string().allow(null).optional(),
  notes: Joi.string().trim().max(500).optional(),
}).min(1);

// Esquemas de parámetros
export const idParamSchema = Joi.object({
  id: Joi.string().required(),
});

export const weeklyMenuParamsSchema = Joi.object({
  weeklyMenuId: Joi.string().required(),
  dayId: Joi.string().required(),
  mealId: Joi.string().required(),
});
