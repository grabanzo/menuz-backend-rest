import swaggerJSDoc from 'swagger-jsdoc';
import { SwaggerDefinition } from 'swagger-jsdoc';

const swaggerDefinition: SwaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Menuz API',
    version: '1.0.0',
    description: 'API para sistema de menús digitales - Gestión de usuarios, grupos, recetas y menús semanales',
    license: {
      name: 'MIT',
    },
    contact: {
      name: 'Menuz Team',
      email: 'contact@menuz.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000/api',
      description: 'Servidor de desarrollo',
    },
    {
      url: 'https://api.menuz.com/api',
      description: 'Servidor de producción',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token JWT para autenticación',
      },
    },
    schemas: {
      User: {
        type: 'object',
        required: ['id', 'email', 'name'],
        properties: {
          id: {
            type: 'string',
            description: 'ID único del usuario',
            example: 'clh8d2x1x0001abc123def456',
          },
          email: {
            type: 'string',
            format: 'email',
            description: 'Correo electrónico del usuario',
            example: 'usuario@ejemplo.com',
          },
          name: {
            type: 'string',
            description: 'Nombre completo del usuario',
            example: 'Juan Pérez',
          },
          role: {
            type: 'string',
            enum: ['USER', 'ADMIN'],
            description: 'Rol del usuario',
            example: 'USER',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha de creación',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha de última actualización',
          },
        },
      },
      Group: {
        type: 'object',
        required: ['id', 'name', 'ownerId'],
        properties: {
          id: {
            type: 'string',
            description: 'ID único del grupo',
          },
          name: {
            type: 'string',
            description: 'Nombre del grupo',
            example: 'Mi Familia',
          },
          description: {
            type: 'string',
            description: 'Descripción del grupo',
            example: 'Grupo familiar para compartir recetas',
          },
          ownerId: {
            type: 'string',
            description: 'ID del propietario del grupo',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha de creación',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha de última actualización',
          },
        },
      },
      Recipe: {
        type: 'object',
        required: ['id', 'name', 'authorId'],
        properties: {
          id: {
            type: 'string',
            description: 'ID único de la receta',
          },
          name: {
            type: 'string',
            description: 'Nombre de la receta',
            example: 'Paella Valenciana',
          },
          description: {
            type: 'string',
            description: 'Descripción de la receta',
            example: 'Receta tradicional de paella valenciana',
          },
          ingredients: {
            type: 'array',
            items: {
              type: 'string',
            },
            description: 'Lista de ingredientes',
            example: ['Arroz', 'Pollo', 'Verduras', 'Azafrán'],
          },
          instructions: {
            type: 'string',
            description: 'Instrucciones de preparación',
            example: 'Sofreír el pollo, añadir el arroz...',
          },
          preparationTime: {
            type: 'integer',
            description: 'Tiempo de preparación en minutos',
            example: 45,
          },
          difficulty: {
            type: 'string',
            enum: ['EASY', 'MEDIUM', 'HARD'],
            description: 'Nivel de dificultad',
            example: 'MEDIUM',
          },
          authorId: {
            type: 'string',
            description: 'ID del autor de la receta',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha de creación',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha de última actualización',
          },
        },
      },
      WeeklyMenu: {
        type: 'object',
        required: ['id', 'name', 'groupId', 'startDate', 'endDate'],
        properties: {
          id: {
            type: 'string',
            description: 'ID único del menú semanal',
          },
          name: {
            type: 'string',
            description: 'Nombre del menú semanal',
            example: 'Menú Semana del 1 al 7 de Enero',
          },
          groupId: {
            type: 'string',
            description: 'ID del grupo al que pertenece',
          },
          startDate: {
            type: 'string',
            format: 'date',
            description: 'Fecha de inicio',
            example: '2024-01-01',
          },
          endDate: {
            type: 'string',
            format: 'date',
            description: 'Fecha de fin',
            example: '2024-01-07',
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha de creación',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Fecha de última actualización',
          },
        },
      },
      Error: {
        type: 'object',
        required: ['error', 'message'],
        properties: {
          error: {
            type: 'string',
            description: 'Código de error',
            example: 'ValidationError',
          },
          message: {
            type: 'string',
            description: 'Mensaje descriptivo del error',
            example: 'Los datos proporcionados no son válidos',
          },
          details: {
            type: 'object',
            description: 'Detalles adicionales del error',
          },
        },
      },
    },
  },
  tags: [
    {
      name: 'Auth',
      description: 'Endpoints de autenticación y autorización',
    },
    {
      name: 'Users',
      description: 'Gestión de usuarios',
    },
    {
      name: 'Groups',
      description: 'Gestión de grupos',
    },
    {
      name: 'Recipes',
      description: 'Gestión de recetas',
    },
    {
      name: 'Weekly Menus',
      description: 'Gestión de menús semanales',
    },
    {
      name: 'Health',
      description: 'Endpoints de salud y monitoreo',
    },
  ],
};

const options = {
  definition: swaggerDefinition,
  apis: [
    './src/routes/*.ts',
    './src/controllers/*.ts',
    './src/types/*.ts',
  ],
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
