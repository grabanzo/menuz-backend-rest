import { Request, Response } from 'express';
import prisma from '@/config/database';

export class HealthController {
  async basicHealth(_req: Request, res: Response): Promise<void> {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  }

  async databaseHealth(_req: Request, res: Response): Promise<void> {
    try {
      // Test database connection
      await prisma.$queryRaw`SELECT 1`;
      
      res.json({
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(503).json({
        status: 'error',
        database: 'disconnected',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      });
    }
  }
}

export const healthController = new HealthController();
