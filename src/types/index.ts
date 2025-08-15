import { User, Group, Recipe, WeeklyMenu, DayMenu, Meal, DayOfWeek, MealType } from '@prisma/client';

// Tipos extendidos para respuestas API
export interface UserWithGroup extends User {
  group?: {
    id: string;
    name: string;
  } | null;
}

export interface GroupWithCounts extends Group {
  _count: {
    users: number;
    recipes: number;
    weeklyMenus: number;
  };
  users?: Array<{
    id: string;
    name: string | null;
    email: string;
    createdAt: Date;
  }>;
}

export interface RecipeWithGroup {
  id: string;
  name: string;
  description: string | null;
  instructions: string | null;
  createdAt: Date;
  updatedAt: Date;
  groupId: string;
  group: {
    id: string;
    name: string;
  };
  ingredients: Ingredient[];
}

export interface WeeklyMenuWithDays extends WeeklyMenu {
  group: {
    id: string;
    name: string;
  };
  days: DayMenuWithMeals[];
}

export interface DayMenuWithMeals extends DayMenu {
  meals: MealWithRecipe[];
}

export interface MealWithRecipe extends Meal {
  recipe?: {
    id: string;
    name: string;
    description: string | null;
    ingredients: Ingredient[];
  } | null;
}

// Interfaces para requests
export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface UpdateUserRequest {
  email?: string;
  name?: string;
}

export interface JoinGroupRequest {
  groupId: string;
}

export interface CreateGroupRequest {
  name: string;
}

export interface UpdateGroupRequest {
  name?: string;
}

export interface Ingredient {
  name: string;
  quantity: string;
  unit: string;
  notes?: string;
}

export interface CreateRecipeRequest {
  name: string;
  description?: string;
  instructions?: string;
  ingredients: Ingredient[];
}

export interface UpdateRecipeRequest {
  name?: string;
  description?: string;
  instructions?: string;
  ingredients?: Ingredient[];
}

export interface CreateWeeklyMenuRequest {
  name: string;
  startDate: string; // ISO date string
}

export interface UpdateMealRequest {
  recipeId?: string | null;
  notes?: string;
}

// Interfaces para respuestas de auth
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: UserWithGroup;
  tokens: AuthTokens;
  message: string;
}

export interface RefreshResponse {
  accessToken: string;
  message: string;
}

// Interface para JWT payload
export interface JWTPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

// Interface para el contexto del request con usuario autenticado
export interface AuthenticatedRequest extends Request {
  user: UserWithGroup;
}

// Interfaces para paginación
export interface PaginationQuery {
  page?: string;
  limit?: string;
  search?: string;
}

export interface WeeklyMenuQuery extends PaginationQuery {
  isActive?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

// Tipos para exportar
export { User, Group, Recipe, WeeklyMenu, DayMenu, Meal, DayOfWeek, MealType };
