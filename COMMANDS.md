# Comandos Útiles - Menuz API

## 🚀 Inicio Rápido

```bash
# Instalación inicial
npm install
cp .env.example .env  # Edita las variables de entorno
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

## 📦 Gestión de Dependencias

```bash
# Instalar todas las dependencias
npm install

# Instalar solo dependencias de producción
npm ci --only=production

# Actualizar dependencias
npm update

# Auditar vulnerabilidades
npm audit
npm audit fix
```

## 🗄️ Base de Datos

```bash
# Generar cliente Prisma después de cambios en schema
npm run db:generate

# Empujar cambios del schema a la base de datos (desarrollo)
npm run db:push

# Crear y ejecutar migraciones (producción)
npm run db:migrate

# Poblar con datos de ejemplo
npm run db:seed

# Abrir Prisma Studio (GUI de base de datos)
npm run db:studio

# Resetear completamente la base de datos
npm run db:reset

# Formato del schema de Prisma
npx prisma format
```

## 🔧 Desarrollo

```bash
# Iniciar servidor de desarrollo con hot reload
npm run dev

# Compilar TypeScript
npm run build

# Iniciar en producción
npm start

# Verificar tipos TypeScript
npx tsc --noEmit
```

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Tests en modo watch (se ejecutan al guardar)
npm run test:watch

# Tests con reporte de cobertura
npm run test:coverage

# Ejecutar tests específicos
npm test -- auth.test.ts
npm test -- --grep "should create user"

# Tests con output detallado
npm test -- --verbose
```

## 🔍 Calidad de Código

```bash
# Ejecutar ESLint
npm run lint

# Ejecutar ESLint con auto-fix
npm run lint:fix

# Verificar formateo de código
npm run prettier:check

# Aplicar formateo automático
npm run prettier:write
```

## 🐳 Docker

```bash
# Construir imagen
docker build -t menuz-api .

# Ejecutar contenedor
docker run -p 3000:3000 --env-file .env menuz-api

# Usar Docker Compose
docker-compose up -d

# Con perfil PostgreSQL
docker-compose --profile postgres up -d

# Con todos los servicios
docker-compose --profile postgres --profile redis --profile nginx up -d

# Ver logs
docker-compose logs -f menuz-api

# Parar servicios
docker-compose down
```

## 📊 Monitoreo y Logs

```bash
# Ver logs en tiempo real
tail -f logs/app.log

# Monitorear performance
npm install -g clinic
clinic doctor -- npm start

# Análisis de memoria
clinic heapdump -- npm start
```

## 🔧 Comandos de Utilidad

```bash
# Verificar estructura del proyecto
tree -I 'node_modules|dist|coverage'

# Contar líneas de código
find src -name "*.ts" | xargs wc -l

# Buscar TODOs en el código
grep -r "TODO\|FIXME" src/

# Generar documentación de API
npm run swagger:generate

# Verificar variables de entorno
node -e "console.log(process.env)" | grep -E "(JWT|DATABASE|NODE_ENV)"
```

## 🚀 Despliegue

### Heroku

```bash
# Instalar Heroku CLI
npm install -g heroku

# Login a Heroku
heroku login

# Crear aplicación
heroku create tu-app-name

# Configurar variables de entorno
heroku config:set JWT_SECRET=tu-jwt-secret
heroku config:set DATABASE_URL=tu-database-url

# Desplegar
git push heroku main

# Ver logs
heroku logs --tail
```

### Vercel

```bash
# Instalar Vercel CLI
npm install -g vercel

# Desplegar
vercel

# Configurar variables de entorno
vercel env add JWT_SECRET production
```

### Railway

```bash
# Instalar Railway CLI
npm install -g @railway/cli

# Login
railway login

# Crear proyecto
railway init

# Desplegar
railway up
```

## 🧹 Limpieza

```bash
# Limpiar cache de npm
npm cache clean --force

# Limpiar archivos de construcción
rm -rf dist/ coverage/ .nyc_output/

# Limpiar node_modules y reinstalar
rm -rf node_modules/ package-lock.json
npm install

# Limpiar base de datos de desarrollo
rm -f *.db *.db-journal
```

## 🔧 Debugging

```bash
# Debugger con Node.js
node --inspect dist/server.js

# Debug con VS Code
# Usar configuración de launch.json

# Mostrar queries SQL
DEBUG=prisma:* npm run dev

# Logs detallados
DEBUG=* npm run dev

# Profile de memoria
node --prof dist/server.js
node --prof-process isolate-*.log > processed.txt
```

## 📈 Performance

```bash
# Benchmark de rendimiento
npm install -g autocannon
autocannon http://localhost:3000/api/health

# Análisis de bundle
npm install -g webpack-bundle-analyzer
npm run build
npx webpack-bundle-analyzer dist/

# Monitoreo de memoria
node --expose-gc --inspect dist/server.js
```

## 🔐 Seguridad

```bash
# Auditar dependencias
npm audit

# Verificar vulnerabilidades
npm install -g snyk
snyk test

# Generar secrets seguros
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Verificar configuración SSL
openssl s_client -connect localhost:443
```

## 📝 Notas de Desarrollo

- Usa `npm run dev` para desarrollo local
- Los tests se ejecutan con base de datos en memoria
- El seeding crea usuario: `maria@example.com` / `password123`
- Prisma Studio está disponible en http://localhost:5555
- Los logs se guardan en `logs/` en producción
- El rate limiting permite 100 requests por 15 minutos por IP

## 🆘 Troubleshooting

```bash
# Puerto en uso
lsof -ti:3000 | xargs kill -9

# Permisos de base de datos
chmod 664 *.db

# Regenerar node_modules
rm -rf node_modules package-lock.json && npm install

# Verificar conectividad de base de datos
npm run db:studio
```
