import prisma from '@/config/database';
import { UpdateUserRequest, JoinGroupRequest, UserWithGroup } from '@/types';
import { NotFoundError, ConflictError } from '@/utils/errors';

export class UserService {
  async updateProfile(userId: string, data: UpdateUserRequest): Promise<UserWithGroup> {
    // Si se actualiza el email, verificar que no esté en uso
    if (data.email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          email: data.email,
          id: { not: userId },
        },
      });

      if (existingUser) {
        throw new ConflictError('El email ya está en uso');
      }
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return user;
  }

  async joinGroup(userId: string, data: JoinGroupRequest): Promise<UserWithGroup> {
    // Verificar que el grupo existe
    const group = await prisma.group.findUnique({
      where: { id: data.groupId },
    });

    if (!group) {
      throw new NotFoundError('Grupo no encontrado');
    }

    // Verificar que el usuario no pertenezca ya a un grupo
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (currentUser?.groupId) {
      throw new ConflictError('Ya perteneces a un grupo. Debes salir del grupo actual primero');
    }

    // Unir al grupo
    const user = await prisma.user.update({
      where: { id: userId },
      data: { groupId: data.groupId },
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return user;
  }

  async leaveGroup(userId: string): Promise<UserWithGroup> {
    // Verificar que el usuario pertenece a un grupo
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!currentUser?.groupId) {
      throw new ConflictError('No perteneces a ningún grupo');
    }

    // Salir del grupo
    const user = await prisma.user.update({
      where: { id: userId },
      data: { groupId: null },
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return user;
  }
}

export const userService = new UserService();
