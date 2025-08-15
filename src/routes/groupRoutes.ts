import { Router } from 'express';
import { groupController } from '@/controllers/groupController';
import { validate, validateQuery } from '@/middleware/validation';
import { authenticateToken } from '@/middleware/auth';
import { 
  createGroupSchema, 
  updateGroupSchema,
  groupsQuerySchema
} from '@/validators';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

/**
 * @swagger
 * /groups:
 *   post:
 *     tags: [Groups]
 *     summary: Crear nuevo grupo
 *     description: Crea un nuevo grupo y asigna al usuario actual como propietario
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Mi Familia"
 *               description:
 *                 type: string
 *                 example: "Grupo familiar para compartir recetas"
 *     responses:
 *       201:
 *         description: Grupo creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Grupo creado exitosamente"
 *                 group:
 *                   $ref: '#/components/schemas/Group'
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
 *       409:
 *         description: El usuario ya pertenece a un grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', validate(createGroupSchema), groupController.createGroup.bind(groupController));

/**
 * @swagger
 * /groups:
 *   get:
 *     tags: [Groups]
 *     summary: Obtener grupos públicos
 *     description: Lista los grupos públicos disponibles con paginación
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
 *         description: Término de búsqueda en nombre o descripción
 *     responses:
 *       200:
 *         description: Lista de grupos obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 groups:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Group'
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
 */
router.get('/', validateQuery(groupsQuerySchema), groupController.getPublicGroups.bind(groupController));

/**
 * @swagger
 * /groups/my-group:
 *   get:
 *     tags: [Groups]
 *     summary: Obtener mi grupo
 *     description: Obtiene la información del grupo al que pertenece el usuario autenticado
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Información del grupo obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 group:
 *                   allOf:
 *                     - $ref: '#/components/schemas/Group'
 *                     - type: object
 *                       properties:
 *                         members:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                               email:
 *                                 type: string
 *                               role:
 *                                 type: string
 *                                 enum: ['OWNER', 'MEMBER']
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: El usuario no pertenece a ningún grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/my-group', groupController.getMyGroup.bind(groupController));

/**
 * @swagger
 * /groups/my-group:
 *   put:
 *     tags: [Groups]
 *     summary: Actualizar mi grupo
 *     description: Actualiza la información del grupo del usuario (solo propietarios)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Mi Nueva Familia"
 *               description:
 *                 type: string
 *                 example: "Descripción actualizada del grupo"
 *     responses:
 *       200:
 *         description: Grupo actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Grupo actualizado exitosamente"
 *                 group:
 *                   $ref: '#/components/schemas/Group'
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
 *         description: Solo el propietario puede actualizar el grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: El usuario no pertenece a ningún grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/my-group', validate(updateGroupSchema), groupController.updateMyGroup.bind(groupController));

/**
 * @swagger
 * /groups/my-group:
 *   delete:
 *     tags: [Groups]
 *     summary: Eliminar mi grupo
 *     description: Elimina el grupo del usuario (solo propietarios)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Grupo eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Grupo eliminado exitosamente"
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Solo el propietario puede eliminar el grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: El usuario no pertenece a ningún grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/my-group', groupController.deleteMyGroup.bind(groupController));

export default router;
