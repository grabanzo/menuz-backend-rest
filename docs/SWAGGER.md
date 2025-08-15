# Documentación Swagger - Menuz API

## 🚀 Acceso rápido

Una vez que el servidor esté ejecutándose, puedes acceder a la documentación interactiva de Swagger en:

- **Swagger UI**: http://localhost:3000/api-docs
- **Spec JSON**: http://localhost:3000/api-docs.json

## 📖 ¿Qué incluye?

✅ **Documentación completa**: Todos los endpoints con descripcirones detalladas
✅ **Interfaz interactiva**: Prueba los endpoints directamente desde el navegador  
✅ **Autenticación JWT**: Configuración para probar endpoints protegidos
✅ **Esquemas reutilizables**: Modelos de datos bien definidos
✅ **Ejemplos reales**: Requests y responses de ejemplo

## 🔧 Cómo usar

### 1. Iniciar el servidor
```bash
npm run dev
```

### 2. Abrir Swagger UI
Navega a: http://localhost:3000/api-docs

### 3. Probar endpoints sin autenticación
- `/health` - Verificar estado del servidor
- `/health/db` - Verificar conexión a la base de datos
- `/auth/register` - Registrar nuevo usuario
- `/auth/login` - Iniciar sesión

### 4. Probar endpoints con autenticación

#### Paso 1: Obtener token
1. Ve al endpoint `/auth/login`
2. Haz clic en "Try it out"  
3. Ingresa credenciales válidas
4. Ejecuta la petición
5. Copia el `accessToken` de la respuesta

#### Paso 2: Configurar autenticación
1. Haz clic en el botón "Authorize" 🔒 en la parte superior
2. En el campo "Value", ingresa: `Bearer TU_ACCESS_TOKEN`
3. Haz clic en "Authorize"
4. Cierra el modal

#### Paso 3: Usar endpoints protegidos
Ahora puedes probar endpoints que requieren autenticación como:
- `/auth/profile`
- `/auth/logout`
- `/users/*`
- `/groups/*`
- `/recipes/*`
- `/weekly-menus/*`

## 🛠 Para desarrolladores

### Agregar documentación a nuevos endpoints

Usa anotaciones JSDoc con el formato Swagger/OpenAPI 3.0:

```javascript
/**
 * @swagger
 * /mi-endpoint:
 *   post:
 *     tags: [Mi Tag]
 *     summary: Descripción corta del endpoint
 *     description: Descripción detallada de lo que hace
 *     security:
 *       - BearerAuth: []  # Solo si requiere autenticación
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - campo1
 *             properties:
 *               campo1:
 *                 type: string
 *                 example: "valor de ejemplo"
 *     responses:
 *       200:
 *         description: Respuesta exitosa
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MiEsquema'
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/mi-endpoint', miController.miMetodo);
```

### Agregar nuevos esquemas

Edita el archivo `src/config/swagger.ts` en la sección `components.schemas`:

```javascript
MiNuevoEsquema: {
  type: 'object',
  required: ['campo1', 'campo2'],
  properties: {
    campo1: {
      type: 'string',
      description: 'Descripción del campo',
      example: 'valor ejemplo'
    },
    campo2: {
      type: 'integer',
      description: 'Otro campo',
      example: 123
    }
  }
}
```

### Generar documentación estática

```bash
npm run docs:generate
```

Esto creará un archivo `docs/swagger.json` con la especificación completa.

## 📝 Estados de respuesta comunes

- `200` - Éxito
- `201` - Creado exitosamente  
- `400` - Error de validación
- `401` - No autenticado
- `403` - Sin permisos
- `404` - Recurso no encontrado
- `409` - Conflicto (ej: email ya existe)
- `500` - Error interno del servidor
- `503` - Servicio no disponible (ej: BD desconectada)

## 🏷 Tags disponibles

- **Auth**: Autenticación y autorización
- **Users**: Gestión de usuarios
- **Groups**: Gestión de grupos  
- **Recipes**: Gestión de recetas
- **Weekly Menus**: Gestión de menús semanales
- **Health**: Endpoints de salud y monitoreo

---

💡 **Tip**: Mantén siempre actualizada la documentación cuando añadas o modifiques endpoints. ¡Tu equipo te lo agradecerá! 🙌
