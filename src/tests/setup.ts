import { beforeAll, afterAll, beforeEach } from '@jest/globals';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./test.db',
    },
  },
});

beforeAll(async () => {
  // Conectar a la base de datos de pruebas
  await prisma.$connect();
  
  // Ejecutar migraciones si es necesario
  // En SQLite, esto creará las tablas automáticamente
});

afterAll(async () => {
  // Limpiar y desconectar
  await prisma.$disconnect();
});

beforeEach(async () => {
  // Limpiar datos entre tests
  const tableNames = [
    'meals',
    'day_menus',
    'weekly_menus',
    'recipes',
    'users',
    'groups',
  ];

  for (const tableName of tableNames) {
    try {
      await prisma.$executeRawUnsafe(`DELETE FROM ${tableName}`);
    } catch (error) {
      // Tabla puede no existir aún, ignorar
    }
  }
});

export { prisma };
