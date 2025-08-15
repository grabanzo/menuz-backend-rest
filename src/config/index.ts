import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

interface Config {
  // Server
  port: number;
  nodeEnv: string;
  
  // Database
  databaseUrl: string;
  
  // JWT
  jwtSecret: string;
  jwtRefreshSecret: string;
  jwtExpiresIn: string;
  jwtRefreshExpiresIn: string;
  
  // Rate Limiting
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  
  // CORS
  corsOrigin: string[];
}

const config: Config = {
  // Server
  port: parseInt(process.env['PORT'] || '3000', 10),
  nodeEnv: process.env['NODE_ENV'] || 'development',
  
  // Database
  databaseUrl: process.env['DATABASE_URL'] || 'file:./dev.db',
  
  // JWT
  jwtSecret: process.env['JWT_SECRET'] || 'fallback-jwt-secret-change-in-production',
  jwtRefreshSecret: process.env['JWT_REFRESH_SECRET'] || 'fallback-refresh-secret-change-in-production',
  jwtExpiresIn: process.env['JWT_EXPIRES_IN'] || '1h',
  jwtRefreshExpiresIn: process.env['JWT_REFRESH_EXPIRES_IN'] || '7d',
  
  // Rate Limiting
  rateLimitWindowMs: parseInt(process.env['RATE_LIMIT_WINDOW_MS'] || '900000', 10), // 15 minutes
  rateLimitMaxRequests: parseInt(process.env['RATE_LIMIT_MAX_REQUESTS'] || '100', 10),
  
  // CORS
  corsOrigin: process.env['CORS_ORIGIN']?.split(',') || ['http://localhost:3000', 'http://localhost:3001'],
};

// Validar configuración requerida
const requiredEnvVars = [
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
] as const;

if (config.nodeEnv === 'production') {
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      throw new Error(`Variable de entorno requerida ${envVar} no está definida`);
    }
  }
}

export default config;
