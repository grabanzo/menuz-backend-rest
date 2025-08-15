import prisma from '@/config/database';
import { 
  CreateGroupRequest, 
  UpdateGroupRequest, 
  GroupWithCounts, 
  PaginationQuery,
  PaginatedResponse 
} from '@/types';
import { NotFoundError, ForbiddenError, ConflictError } from '@/utils/errors';

export class GroupService {
  async createGroup(userId: string, data: CreateGroupRequest): Promise<GroupWithCounts> {
    // Verificar que el usuario no pertenezca ya a un grupo
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (currentUser?.groupId) {
      throw new ConflictError('Ya perteneces a un grupo. Debes salir del grupo actual primero');
    }

    // Crear grupo y asignar el usuario
    const group = await prisma.$transaction(async (tx) => {
      const newGroup = await tx.group.create({
        data: {
          name: data.name,
        },
        include: {
          _count: {
            select: {
              users: true,
              recipes: true,
              weeklyMenus: true,
            },
          },
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true,
            },
          },
        },
      });

      // Asignar el usuario al grupo
      await tx.user.update({
        where: { id: userId },
        data: { groupId: newGroup.id },
      });

      // Recargar con usuario incluido
      return tx.group.findUnique({
        where: { id: newGroup.id },
        include: {
          _count: {
            select: {
              users: true,
              recipes: true,
              weeklyMenus: true,
            },
          },
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true,
            },
          },
        },
      });
    });

    if (!group) {
      throw new Error('Error creating group');
    }

    return group;
  }

  async getPublicGroups(query: PaginationQuery): Promise<PaginatedResponse<GroupWithCounts>> {
    const page = parseInt(query.page || '1');
    const limit = parseInt(query.limit || '10');
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const where = search
      ? {
          name: {
            contains: search,
            mode: 'insensitive' as const,
          },
        }
      : {};

    const [groups, total] = await Promise.all([
      prisma.group.findMany({
        where,
        include: {
          _count: {
            select: {
              users: true,
              recipes: true,
              weeklyMenus: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.group.count({ where }),
    ]);

    return {
      data: groups,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getMyGroup(userId: string): Promise<GroupWithCounts> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('No perteneces a ningún grupo');
    }

    const group = await prisma.group.findUnique({
      where: { id: user.groupId },
      include: {
        _count: {
          select: {
            users: true,
            recipes: true,
            weeklyMenus: true,
          },
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
          },
        },
      },
    });

    if (!group) {
      throw new NotFoundError('Grupo no encontrado');
    }

    return group;
  }

  async updateMyGroup(userId: string, data: UpdateGroupRequest): Promise<GroupWithCounts> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('No perteneces a ningún grupo');
    }

    const group = await prisma.group.update({
      where: { id: user.groupId },
      data,
      include: {
        _count: {
          select: {
            users: true,
            recipes: true,
            weeklyMenus: true,
          },
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
          },
        },
      },
    });

    return group;
  }

  async deleteMyGroup(userId: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { groupId: true },
    });

    if (!user?.groupId) {
      throw new ForbiddenError('No perteneces a ningún grupo');
    }

    // Verificar que sea el único miembro del grupo
    const group = await prisma.group.findUnique({
      where: { id: user.groupId },
      include: {
        _count: {
          select: { users: true },
        },
      },
    });

    if (!group) {
      throw new NotFoundError('Grupo no encontrado');
    }

    if (group._count.users > 1) {
      throw new ConflictError('No puedes eliminar un grupo con otros miembros');
    }

    // Eliminar grupo (cascade eliminará recipes, weeklyMenus, etc.)
    await prisma.group.delete({
      where: { id: user.groupId },
    });

    return {
      message: 'Grupo eliminado exitosamente',
    };
  }
}

export const groupService = new GroupService();
