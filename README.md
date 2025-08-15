# Menuz API Backend

Backend API REST para sistema de menús digitales familiares desarrollado con Node.js, Express, TypeScript y Prisma.

## 🚀 Características

- ✅ **Autenticación JWT** - Sistema completo de registro, login y refresh tokens
- ✅ **Gestión de Grupos** - Organización familiar para compartir menús
- ✅ **Recetas** - CRUD completo de recetas con ingredientes
- ✅ **Menús Semanales** - Planificación semanal de comidas
- ✅ **Validación** - Validación robusta con Joi
- ✅ **Base de Datos** - SQLite con Prisma ORM
- ✅ **Tests** - Suite completa de tests con Jest y Supertest
- ✅ **Seguridad** - Helmet, CORS, Rate Limiting
- ✅ **TypeScript** - Completamente tipado
- ✅ **Documentación** - Swagger/OpenAPI incluido

## 🛠️ Tecnologías

- **Node.js** v18+
- **Express.js** - Framework web
- **TypeScript** - Tipado estático
- **Prisma** - ORM y migraciones
- **SQLite** - Base de datos (desarrollo)
- **JWT** - Autenticación
- **Joi** - Validación de esquemas
- **Jest** - Framework de testing
- **Supertest** - Testing de APIs

## 📦 Instalación

### Prerrequisitos

- Node.js v18 o superior
- npm o yarn

### Pasos

1. **Clona el repositorio**
   ```bash
   git clone <repository-url>
   cd backend-express
   ```

2. **Instala dependencias**
   ```bash
   npm install
   ```

3. **Configura variables de entorno**
   ```bash
   cp .env.example .env
   ```
   
   Edita `.env` con tus valores:
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="tu-jwt-secret-super-seguro-aqui"
   JWT_REFRESH_SECRET="tu-jwt-refresh-secret-super-seguro-aqui"
   PORT=3000
   NODE_ENV="development"
   ```

4. **Genera el cliente Prisma**
   ```bash
   npm run db:generate
   ```

5. **Crea y migra la base de datos**
   ```bash
   npm run db:push
   ```

6. **Pobla la base de datos con datos de ejemplo**
   ```bash
   npm run db:seed
   ```

7. **Inicia el servidor de desarrollo**
   ```bash
   npm run dev
   ```

¡La API estará disponible en `http://localhost:3000`!

## 🎯 Scripts Disponibles

### Desarrollo
- `npm run dev` - Inicia servidor en modo desarrollo con hot reload
- `npm run build` - Compila TypeScript a JavaScript
- `npm start` - Inicia servidor en producción

### Base de Datos
- `npm run db:generate` - Genera cliente Prisma
- `npm run db:push` - Empuja esquema a la base de datos
- `npm run db:migrate` - Ejecuta migraciones
- `npm run db:seed` - Puebla la base de datos con datos de ejemplo
- `npm run db:studio` - Abre Prisma Studio (GUI de base de datos)
- `npm run db:reset` - Resetea la base de datos completamente

### Testing
- `npm test` - Ejecuta todos los tests
- `npm run test:watch` - Ejecuta tests en modo watch
- `npm run test:coverage` - Ejecuta tests con reporte de cobertura

### Calidad de Código
- `npm run lint` - Ejecuta ESLint
- `npm run lint:fix` - Ejecuta ESLint con auto-fix

## 🔐 Autenticación

La API usa JWT para autenticación. Después de registrarse o hacer login, usa el `accessToken` en el header:

```
Authorization: Bearer <access_token>
```

### Usuario de Prueba

Después del seeding, puedes usar:
- **Email:** `maria@example.com`
- **Contraseña:** `password123`

## 📚 Endpoints de la API

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/refresh` - Refrescar token
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/profile` - Obtener perfil

### Usuarios
- `GET /api/users/me` - Mi perfil
- `PUT /api/users/me` - Actualizar perfil
- `POST /api/users/join-group` - Unirse a grupo
- `POST /api/users/leave-group` - Salir del grupo

### Grupos
- `GET /api/groups/` - Listar grupos públicos
- `POST /api/groups/` - Crear grupo
- `GET /api/groups/my-group` - Mi grupo
- `PUT /api/groups/my-group` - Actualizar mi grupo
- `DELETE /api/groups/my-group` - Eliminar mi grupo

### Recetas
- `GET /api/recipes/` - Listar recetas del grupo
- `POST /api/recipes/` - Crear receta
- `GET /api/recipes/:id` - Obtener receta
- `PUT /api/recipes/:id` - Actualizar receta
- `DELETE /api/recipes/:id` - Eliminar receta

### Menús Semanales
- `GET /api/weekly-menus/` - Listar menús
- `POST /api/weekly-menus/` - Crear menú semanal
- `GET /api/weekly-menus/current` - Menú actual activo
- `GET /api/weekly-menus/:id` - Obtener menú específico
- `DELETE /api/weekly-menus/:id` - Eliminar menú
- `PATCH /api/weekly-menus/:id/toggle-active` - Activar/desactivar menú
- `PUT /api/weekly-menus/:weeklyMenuId/days/:dayId/meals/:mealId` - Asignar receta a comida

### Health Check
- `GET /` - Información de la API
- `GET /api/health/` - Estado básico del servidor
- `GET /api/health/db` - Estado de la base de datos

## 🧪 Testing

El proyecto incluye una suite completa de tests:

```bash
# Ejecutar todos los tests
npm test

# Tests con cobertura
npm run test:coverage

# Tests en modo watch
npm run test:watch
```

### Estructura de Tests
- `src/tests/auth.test.ts` - Tests de autenticación
- `src/tests/groups.test.ts` - Tests de grupos
- `src/tests/recipes.test.ts` - Tests de recetas
- `src/tests/health.test.ts` - Tests de health checks

## 📁 Estructura del Proyecto

```
backend-express/
├── prisma/
│   └── schema.prisma           # Esquema de base de datos
├── src/
│   ├── config/
│   │   ├── index.ts           # Configuración general
│   │   └── database.ts        # Cliente Prisma
│   ├── controllers/           # Controladores de rutas
│   ├── middleware/           # Middlewares personalizados
│   ├── routes/               # Definición de rutas
│   ├── services/             # Lógica de negocio
│   ├── types/                # Tipos TypeScript
│   ├── utils/                # Utilidades
│   ├── validators/           # Esquemas de validación
│   ├── tests/                # Suite de tests
│   │   └── helpers/          # Helpers para tests
│   ├── app.ts                # Configuración de Express
│   └── server.ts             # Punto de entrada
├── package.json
├── tsconfig.json
├── .eslintrc.js
└── README.md
```

## 🚀 Despliegue

### Variables de Entorno de Producción

Asegúrate de configurar estas variables en producción:

```env
NODE_ENV=production
DATABASE_URL="tu-database-url-de-produccion"
JWT_SECRET="jwt-secret-super-seguro-para-produccion"
JWT_REFRESH_SECRET="refresh-secret-super-seguro-para-produccion"
PORT=3000
CORS_ORIGIN="https://tu-frontend-domain.com"
```

### Dockerfile (Ejemplo)

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build
RUN npm run db:generate

EXPOSE 3000

CMD ["npm", "start"]
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📋 Roadmap

- [ ] **Notificaciones** - Sistema de notificaciones push
- [ ] **Listas de Compras** - Generación automática desde menús
- [ ] **Categorías de Recetas** - Organización por tipo de cocina
- [ ] **Imágenes** - Subida de imágenes para recetas
- [ ] **Compartir Recetas** - Entre diferentes grupos
- [ ] **API Móvil** - Optimizaciones para app móvil
- [ ] **PostgreSQL** - Migración para producción
- [ ] **Redis** - Cache y sesiones
- [ ] **Docker** - Contenedorización completa

## ⚖️ Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👥 Equipo

Desarrollado con ❤️ por el equipo de Menuz

---

¿Preguntas? ¡Abre un issue o contáctanos!

**Happy Coding! 🚀**
