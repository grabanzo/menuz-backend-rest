import { Router } from 'express';
import { healthController } from '@/controllers/healthController';

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Verificar estado básico del servidor
 *     description: Devuelve el estado básico del servidor incluyendo timestamp y uptime
 *     responses:
 *       200:
 *         description: Servidor funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "ok"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 *                 uptime:
 *                   type: number
 *                   description: Tiempo en segundos que lleva ejecutándose el servidor
 *                   example: 3600.5
 */
router.get('/', healthController.basicHealth.bind(healthController));

/**
 * @swagger
 * /health/db:
 *   get:
 *     tags: [Health]
 *     summary: Verificar estado de la base de datos
 *     description: Verifica la conexión con la base de datos PostgreSQL
 *     responses:
 *       200:
 *         description: Base de datos conectada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "ok"
 *                 database:
 *                   type: string
 *                   example: "connected"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 *       503:
 *         description: Error de conexión con la base de datos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "error"
 *                 database:
 *                   type: string
 *                   example: "disconnected"
 *                 error:
 *                   type: string
 *                   example: "Connection timeout"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 */
router.get('/db', healthController.databaseHealth.bind(healthController));

export default router;
