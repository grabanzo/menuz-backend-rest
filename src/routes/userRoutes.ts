import { Router } from 'express';
import { userController } from '@/controllers/userController';
import { validate } from '@/middleware/validation';
import { authenticateToken } from '@/middleware/auth';
import { updateUserSchema, joinGroupSchema } from '@/validators';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

/**
 * @swagger
 * /users/me:
 *   get:
 *     tags: [Users]
 *     summary: Obtener mi perfil
 *     description: Obtiene la información completa del usuario autenticado
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   allOf:
 *                     - $ref: '#/components/schemas/User'
 *                     - type: object
 *                       properties:
 *                         group:
 *                           type: object
 *                           nullable: true
 *                           properties:
 *                             id:
 *                               type: string
 *                             name:
 *                               type: string
 *                             description:
 *                               type: string
 *                             memberCount:
 *                               type: integer
 *                         statistics:
 *                           type: object
 *                           properties:
 *                             recipesCreated:
 *                               type: integer
 *                               example: 15
 *                             menusCreated:
 *                               type: integer
 *                               example: 8
 *       401:
 *         description: Token no proporcionado o inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/me', userController.getMe.bind(userController));

/**
 * @swagger
 * /users/me:
 *   put:
 *     tags: [Users]
 *     summary: Actualizar mi perfil
 *     description: Actualiza la información del perfil del usuario autenticado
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
 *                 example: "Juan Carlos Pérez"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "juan.carlos@ejemplo.com"
 *               currentPassword:
 *                 type: string
 *                 description: Contraseña actual (requerida si se cambia email o password)
 *                 example: "miPassword123"
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *                 description: Nueva contraseña (opcional)
 *                 example: "nuevaPassword456"
 *     responses:
 *       200:
 *         description: Perfil actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Perfil actualizado exitosamente"
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Error de validación o contraseña actual incorrecta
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
 *         description: El email ya está en uso por otro usuario
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/me', validate(updateUserSchema), userController.updateMe.bind(userController));

/**
 * @swagger
 * /users/join-group:
 *   post:
 *     tags: [Users]
 *     summary: Unirse a un grupo
 *     description: Permite al usuario unirse a un grupo existente mediante código de invitación
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - groupId
 *             properties:
 *               groupId:
 *                 type: string
 *                 description: ID del grupo al que se quiere unir
 *                 example: "clh8d2x1x0001abc123def456"
 *               inviteCode:
 *                 type: string
 *                 description: Código de invitación del grupo (si es requerido)
 *                 example: "INVITE123"
 *     responses:
 *       200:
 *         description: Se unió al grupo exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Te has unido al grupo exitosamente"
 *                 group:
 *                   $ref: '#/components/schemas/Group'
 *       400:
 *         description: Error de validación o código de invitación inválido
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
 *       404:
 *         description: Grupo no encontrado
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
router.post('/join-group', validate(joinGroupSchema), userController.joinGroup.bind(userController));

/**
 * @swagger
 * /users/leave-group:
 *   post:
 *     tags: [Users]
 *     summary: Salir del grupo actual
 *     description: Permite al usuario salir de su grupo actual (los propietarios no pueden salir)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Salió del grupo exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Has salido del grupo exitosamente"
 *       400:
 *         description: El propietario no puede salir del grupo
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
 *       404:
 *         description: El usuario no pertenece a ningún grupo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/leave-group', userController.leaveGroup.bind(userController));

export default router;
