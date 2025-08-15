import app from './app';
import config from '@/config';
import prisma from '@/config/database';

async function startServer(): Promise<void> {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Conectado a la base de datos');

    // Start server
    const server = app.listen(config.port, () => {
      console.log(`🚀 Servidor iniciado en http://localhost:${config.port}`);
      console.log(`🌍 Entorno: ${config.nodeEnv}`);
      console.log(`📖 API Docs disponible en http://localhost:${config.port}/api`);
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      console.log(`\n${signal} recibido. Cerrando servidor gracefully...`);
      
      server.close(async () => {
        console.log('🔄 Servidor HTTP cerrado');
        
        try {
          await prisma.$disconnect();
          console.log('🔄 Conexión de base de datos cerrada');
          process.exit(0);
        } catch (error) {
          console.error('❌ Error cerrando conexión de base de datos:', error);
          process.exit(1);
        }
      });

      // Force close server after 30 seconds
      setTimeout(() => {
        console.error('⏰ Forzando cierre del servidor después de 30s');
        process.exit(1);
      }, 30000);
    };

    // Listen for shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
}

// Solo iniciar el servidor si este archivo es ejecutado directamente
if (require.main === module) {
  startServer().catch((error) => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  });
}

export default app;
