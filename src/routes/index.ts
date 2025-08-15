import { Router } from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import groupRoutes from './groupRoutes';
import recipeRoutes from './recipeRoutes';
import weeklyMenuRoutes from './weeklyMenuRoutes';
import healthRoutes from './healthRoutes';

const router = Router();

// Definir todas las rutas de la API
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/groups', groupRoutes);
router.use('/recipes', recipeRoutes);
router.use('/weekly-menus', weeklyMenuRoutes);
router.use('/health', healthRoutes);

export default router;
