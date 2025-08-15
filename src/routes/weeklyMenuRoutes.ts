import { Router } from 'express';
import { weeklyMenuController } from '@/controllers/weeklyMenuController';
import { validate, validateQuery, validateParams } from '@/middleware/validation';
import { authenticateToken, requireGroup } from '@/middleware/auth';
import { 
  createWeeklyMenuSchema,
  weeklyMenusQuerySchema,
  updateMealSchema,
  idParamSchema,
  weeklyMenuParamsSchema
} from '@/validators';

const router = Router();

// Todas las rutas requieren autenticación y pertenecer a un grupo
router.use(authenticateToken, requireGroup);

/**
 * @swagger
 * /weekly-menus:
 *   get:
 *     tags: [Weekly Menus]
 *     summary: Obtener menús semanales del grupo
 *     description: Lista los menús semanales del grupo con paginación y filtros
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Elementos por página
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Término de búsqueda en nombre del menú
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filtrar por menús activos
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar desde fecha específica
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filtrar hasta fecha específica
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, startDate, endDate, createdAt]
 *           default: startDate
 *         description: Campo para ordenar
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Orden de clasificación
 *     responses:
 *       200:
 *         description: Lista de menús semanales obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 weeklyMenus:
 *                   type: array
 *                   items:
 *                     allOf:
 *                       - $ref: '#/components/schemas/WeeklyMenu'
 *                       - type: object
 *                         properties:
 *                           creator:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
 *                           mealsCount:
 *                             type: integer
 *                             description: Número total de comidas planificadas
 *                             example: 21
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total:
 *                       type: integer
 *                       example: 15
 *                     pages:
 *                       type: integer
 *                       example: 2
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Usuario no pertenece a un grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', validateQuery(weeklyMenusQuerySchema), weeklyMenuController.getWeeklyMenus.bind(weeklyMenuController));

/**
 * @swagger
 * /weekly-menus:
 *   post:
 *     tags: [Weekly Menus]
 *     summary: Crear nuevo menú semanal
 *     description: Crea un nuevo menú semanal para el grupo del usuario
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - startDate
 *               - endDate
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Menú Semana del 1 al 7 de Enero"
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-07"
 *               description:
 *                 type: string
 *                 example: "Menú semanal con enfoque en comida mediterránea"
 *               isActive:
 *                 type: boolean
 *                 default: false
 *                 description: Si el menú debe activarse inmediatamente
 *                 example: true
 *               templateId:
 *                 type: string
 *                 description: ID de un menú existente para usar como plantilla
 *                 example: "clh8d2x1x0001abc123def456"
 *     responses:
 *       201:
 *         description: Menú semanal creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Menú semanal creado exitosamente"
 *                 weeklyMenu:
 *                   allOf:
 *                     - $ref: '#/components/schemas/WeeklyMenu'
 *                     - type: object
 *                       properties:
 *                         days:
 *                           type: array
 *                           description: Días de la semana con estructura básica
 *                           items:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                                 example: "Lunes"
 *                               date:
 *                                 type: string
 *                                 format: date
 *                                 example: "2024-01-01"
 *                               meals:
 *                                 type: array
 *                                 items:
 *                                   type: object
 *                                   properties:
 *                                     id:
 *                                       type: string
 *                                     type:
 *                                       type: string
 *                                       enum: [BREAKFAST, LUNCH, DINNER, SNACK]
 *                                     recipeId:
 *                                       type: string
 *                                       nullable: true
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Usuario no pertenece a un grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Ya existe un menú activo en esas fechas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', validate(createWeeklyMenuSchema), weeklyMenuController.createWeeklyMenu.bind(weeklyMenuController));

/**
 * @swagger
 * /weekly-menus/current:
 *   get:
 *     tags: [Weekly Menus]
 *     summary: Obtener menú semanal actual
 *     description: Obtiene el menú semanal activo para la semana actual del grupo
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Menú semanal actual obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 weeklyMenu:
 *                   allOf:
 *                     - $ref: '#/components/schemas/WeeklyMenu'
 *                     - type: object
 *                       properties:
 *                         days:
 *                           type: array
 *                           description: Días de la semana con comidas planificadas
 *                           items:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                                 example: "Lunes"
 *                               date:
 *                                 type: string
 *                                 format: date
 *                                 example: "2024-01-01"
 *                               meals:
 *                                 type: array
 *                                 items:
 *                                   type: object
 *                                   properties:
 *                                     id:
 *                                       type: string
 *                                     type:
 *                                       type: string
 *                                       enum: [BREAKFAST, LUNCH, DINNER, SNACK]
 *                                     recipe:
 *                                       allOf:
 *                                         - $ref: '#/components/schemas/Recipe'
 *                                         - type: object
 *                                           nullable: true
 *                                     notes:
 *                                       type: string
 *                                       example: "Preparar la noche anterior"
 *                         progress:
 *                           type: object
 *                           properties:
 *                             totalMeals:
 *                               type: integer
 *                               example: 21
 *                             plannedMeals:
 *                               type: integer
 *                               example: 15
 *                             completionPercentage:
 *                               type: number
 *                               format: float
 *                               example: 71.43
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Usuario no pertenece a un grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: No hay menú activo para la semana actual
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/current', weeklyMenuController.getCurrentWeeklyMenu.bind(weeklyMenuController));

/**
 * @swagger
 * /weekly-menus/{id}:
 *   get:
 *     tags: [Weekly Menus]
 *     summary: Obtener menú semanal por ID
 *     description: Obtiene los detalles completos de un menú semanal específico
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del menú semanal
 *         example: "clh8d2x1x0001abc123def456"
 *     responses:
 *       200:
 *         description: Menú semanal obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 weeklyMenu:
 *                   allOf:
 *                     - $ref: '#/components/schemas/WeeklyMenu'
 *                     - type: object
 *                       properties:
 *                         creator:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                             name:
 *                               type: string
 *                             email:
 *                               type: string
 *                         days:
 *                           type: array
 *                           description: Días de la semana con todas las comidas
 *                           items:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                                 example: "Lunes"
 *                               date:
 *                                 type: string
 *                                 format: date
 *                                 example: "2024-01-01"
 *                               meals:
 *                                 type: array
 *                                 items:
 *                                   type: object
 *                                   properties:
 *                                     id:
 *                                       type: string
 *                                     type:
 *                                       type: string
 *                                       enum: [BREAKFAST, LUNCH, DINNER, SNACK]
 *                                     recipe:
 *                                       allOf:
 *                                         - $ref: '#/components/schemas/Recipe'
 *                                         - type: object
 *                                           nullable: true
 *                                     notes:
 *                                       type: string
 *                                       example: "Preparar con antelación"
 *                         statistics:
 *                           type: object
 *                           properties:
 *                             totalRecipes:
 *                               type: integer
 *                               example: 15
 *                             uniqueRecipes:
 *                               type: integer
 *                               example: 12
 *                             averagePreparationTime:
 *                               type: number
 *                               format: float
 *                               example: 32.5
 *                             nutritionalSummary:
 *                               type: object
 *                               properties:
 *                                 totalCalories:
 *                                   type: integer
 *                                   example: 12450
 *                                 averageCaloriesPerDay:
 *                                   type: number
 *                                   format: float
 *                                   example: 1778.6
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Usuario no pertenece a un grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Menú semanal no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', validateParams(idParamSchema), weeklyMenuController.getWeeklyMenuById.bind(weeklyMenuController));

/**
 * @swagger
 * /weekly-menus/{id}:
 *   delete:
 *     tags: [Weekly Menus]
 *     summary: Eliminar menú semanal
 *     description: Elimina un menú semanal (solo el creador o administradores del grupo)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del menú semanal
 *         example: "clh8d2x1x0001abc123def456"
 *     responses:
 *       200:
 *         description: Menú semanal eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Menú semanal eliminado exitosamente"
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Sin permisos para eliminar este menú
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Menú semanal no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: No se puede eliminar un menú activo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:id', validateParams(idParamSchema), weeklyMenuController.deleteWeeklyMenu.bind(weeklyMenuController));

/**
 * @swagger
 * /weekly-menus/{id}/toggle-active:
 *   patch:
 *     tags: [Weekly Menus]
 *     summary: Activar/desactivar menú semanal
 *     description: Cambia el estado activo de un menú semanal
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del menú semanal
 *         example: "clh8d2x1x0001abc123def456"
 *     responses:
 *       200:
 *         description: Estado del menú cambiado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Menú activado exitosamente"
 *                 weeklyMenu:
 *                   $ref: '#/components/schemas/WeeklyMenu'
 *                 previousActiveMenu:
 *                   type: object
 *                   nullable: true
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     message:
 *                       type: string
 *                       example: "Menú anterior desactivado automáticamente"
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Sin permisos para modificar este menú
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Menú semanal no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Conflicto con fechas de otros menús activos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch('/:id/toggle-active', validateParams(idParamSchema), weeklyMenuController.toggleActive.bind(weeklyMenuController));

/**
 * @swagger
 * /weekly-menus/{weeklyMenuId}/days/{dayId}/meals/{mealId}:
 *   put:
 *     tags: [Weekly Menus]
 *     summary: Actualizar comida específica
 *     description: Actualiza una comida específica de un día del menú semanal
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: weeklyMenuId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del menú semanal
 *         example: "clh8d2x1x0001abc123def456"
 *       - in: path
 *         name: dayId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único del día
 *         example: "clh8d2x1x0002bcd234efg567"
 *       - in: path
 *         name: mealId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la comida
 *         example: "clh8d2x1x0003cde345fgh678"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               recipeId:
 *                 type: string
 *                 nullable: true
 *                 description: ID de la receta a asignar (null para quitar receta)
 *                 example: "clh8d2x1x0004def456ghi789"
 *               notes:
 *                 type: string
 *                 nullable: true
 *                 description: Notas adicionales para la comida
 *                 example: "Preparar con antelación y refrigerar"
 *               servings:
 *                 type: integer
 *                 minimum: 1
 *                 description: Número de porciones a preparar
 *                 example: 4
 *               scheduledTime:
 *                 type: string
 *                 format: time
 *                 description: Hora programada para la comida
 *                 example: "13:30"
 *     responses:
 *       200:
 *         description: Comida actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Comida actualizada exitosamente"
 *                 meal:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     type:
 *                       type: string
 *                       enum: [BREAKFAST, LUNCH, DINNER, SNACK]
 *                     recipe:
 *                       allOf:
 *                         - $ref: '#/components/schemas/Recipe'
 *                         - type: object
 *                           nullable: true
 *                     notes:
 *                       type: string
 *                       nullable: true
 *                     servings:
 *                       type: integer
 *                     scheduledTime:
 *                       type: string
 *                       format: time
 *                     nutritionalInfo:
 *                       type: object
 *                       properties:
 *                         totalCalories:
 *                           type: integer
 *                           example: 420
 *                         protein:
 *                           type: number
 *                           format: float
 *                           example: 25.5
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Sin permisos para modificar este menú
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Menú, día o comida no encontrados
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  '/:weeklyMenuId/days/:dayId/meals/:mealId',
  validateParams(weeklyMenuParamsSchema),
  validate(updateMealSchema),
  (req, res) => {
    weeklyMenuController.updateMeal(
      req as any,
      res
    ).catch(res.status(500).json);
  }
);

export default router;
