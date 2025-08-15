import { Router } from 'express';
import { recipeController } from '@/controllers/recipeController';
import { validate, validateQuery, validateParams } from '@/middleware/validation';
import { authenticateToken, requireGroup } from '@/middleware/auth';
import { 
  createRecipeSchema, 
  updateRecipeSchema,
  recipesQuerySchema,
  idParamSchema
} from '@/validators';

const router = Router();

// Todas las rutas requieren autenticación y pertenecer a un grupo
router.use(authenticateToken, requireGroup);

/**
 * @swagger
 * /recipes:
 *   get:
 *     tags: [Recipes]
 *     summary: Obtener recetas del grupo
 *     description: Lista las recetas disponibles en el grupo con paginación y filtros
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
 *         description: Término de búsqueda en nombre, ingredientes o instrucciones
 *       - in: query
 *         name: difficulty
 *         schema:
 *           type: string
 *           enum: [EASY, MEDIUM, HARD]
 *         description: Filtrar por nivel de dificultad
 *       - in: query
 *         name: authorId
 *         schema:
 *           type: string
 *         description: Filtrar por autor específico
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, createdAt, preparationTime, difficulty]
 *           default: createdAt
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
 *         description: Lista de recetas obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 recipes:
 *                   type: array
 *                   items:
 *                     allOf:
 *                       - $ref: '#/components/schemas/Recipe'
 *                       - type: object
 *                         properties:
 *                           author:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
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
 *                       example: 25
 *                     pages:
 *                       type: integer
 *                       example: 3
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
router.get('/', validateQuery(recipesQuerySchema), recipeController.getRecipes.bind(recipeController));

/**
 * @swagger
 * /recipes:
 *   post:
 *     tags: [Recipes]
 *     summary: Crear nueva receta
 *     description: Crea una nueva receta en el grupo del usuario autenticado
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
 *               - ingredients
 *               - instructions
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Paella Valenciana"
 *               description:
 *                 type: string
 *                 example: "Receta tradicional de paella valenciana con pollo y verduras"
 *               ingredients:
 *                 type: array
 *                 items:
 *                   type: string
 *                 minItems: 1
 *                 example: ["400g de arroz bomba", "1 pollo troceado", "200g de judías verdes", "200g de garrofón", "2 tomates rallados", "Azafrán", "Aceite de oliva", "Sal"]
 *               instructions:
 *                 type: string
 *                 example: "1. Calentar aceite en la paella\n2. Sofreír el pollo hasta dorar\n3. Añadir las verduras...\n4. Incorporar el arroz y el caldo\n5. Cocinar durante 20 minutos"
 *               preparationTime:
 *                 type: integer
 *                 minimum: 1
 *                 description: Tiempo de preparación en minutos
 *                 example: 45
 *               servings:
 *                 type: integer
 *                 minimum: 1
 *                 description: Número de porciones
 *                 example: 6
 *               difficulty:
 *                 type: string
 *                 enum: [EASY, MEDIUM, HARD]
 *                 default: MEDIUM
 *                 example: "MEDIUM"
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["española", "arroz", "tradicional"]
 *               nutritionalInfo:
 *                 type: object
 *                 properties:
 *                   calories:
 *                     type: integer
 *                     example: 350
 *                   protein:
 *                     type: number
 *                     format: float
 *                     example: 15.5
 *                   carbs:
 *                     type: number
 *                     format: float
 *                     example: 45.2
 *                   fat:
 *                     type: number
 *                     format: float
 *                     example: 12.1
 *     responses:
 *       201:
 *         description: Receta creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Receta creada exitosamente"
 *                 recipe:
 *                   $ref: '#/components/schemas/Recipe'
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
 */
router.post('/', validate(createRecipeSchema), recipeController.createRecipe.bind(recipeController));

/**
 * @swagger
 * /recipes/{id}:
 *   get:
 *     tags: [Recipes]
 *     summary: Obtener receta por ID
 *     description: Obtiene los detalles completos de una receta específica
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la receta
 *         example: "clh8d2x1x0001abc123def456"
 *     responses:
 *       200:
 *         description: Receta obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 recipe:
 *                   allOf:
 *                     - $ref: '#/components/schemas/Recipe'
 *                     - type: object
 *                       properties:
 *                         author:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                             name:
 *                               type: string
 *                             email:
 *                               type: string
 *                         usageStats:
 *                           type: object
 *                           properties:
 *                             timesUsedInMenus:
 *                               type: integer
 *                               example: 8
 *                             lastUsed:
 *                               type: string
 *                               format: date-time
 *                               example: "2024-01-10T14:30:00.000Z"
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
 *         description: Receta no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id', validateParams(idParamSchema), recipeController.getRecipeById.bind(recipeController));

/**
 * @swagger
 * /recipes/{id}:
 *   put:
 *     tags: [Recipes]
 *     summary: Actualizar receta
 *     description: Actualiza una receta existente (solo el autor o administradores del grupo)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la receta
 *         example: "clh8d2x1x0001abc123def456"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Paella Valenciana Mejorada"
 *               description:
 *                 type: string
 *                 example: "Versión mejorada de la receta tradicional"
 *               ingredients:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["400g de arroz bomba", "1 pollo troceado", "200g de judías verdes"]
 *               instructions:
 *                 type: string
 *                 example: "Instrucciones actualizadas para la preparación..."
 *               preparationTime:
 *                 type: integer
 *                 minimum: 1
 *                 example: 50
 *               servings:
 *                 type: integer
 *                 minimum: 1
 *                 example: 8
 *               difficulty:
 *                 type: string
 *                 enum: [EASY, MEDIUM, HARD]
 *                 example: "HARD"
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["española", "arroz", "tradicional", "mejorada"]
 *     responses:
 *       200:
 *         description: Receta actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Receta actualizada exitosamente"
 *                 recipe:
 *                   $ref: '#/components/schemas/Recipe'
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
 *         description: Sin permisos para actualizar esta receta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Receta no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/:id', 
  validateParams(idParamSchema), 
  validate(updateRecipeSchema), 
  recipeController.updateRecipe.bind(recipeController)
);

/**
 * @swagger
 * /recipes/{id}:
 *   delete:
 *     tags: [Recipes]
 *     summary: Eliminar receta
 *     description: Elimina una receta (solo el autor o administradores del grupo)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID único de la receta
 *         example: "clh8d2x1x0001abc123def456"
 *     responses:
 *       200:
 *         description: Receta eliminada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Receta eliminada exitosamente"
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Sin permisos para eliminar esta receta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Receta no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: No se puede eliminar - receta en uso en menús activos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/:id', validateParams(idParamSchema), recipeController.deleteRecipe.bind(recipeController));

export default router;
