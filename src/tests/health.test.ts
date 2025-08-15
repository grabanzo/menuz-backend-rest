import request from 'supertest';
import { describe, test, expect } from '@jest/globals';
import app from '../app';

describe('Health Endpoints', () => {
  describe('GET /api/health/', () => {
    test('should return basic health status', async () => {
      const response = await request(app)
        .get('/api/health/')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(typeof response.body.uptime).toBe('number');
    });
  });

  describe('GET /api/health/db', () => {
    test('should return database health status', async () => {
      const response = await request(app)
        .get('/api/health/db')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('database', 'connected');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('GET /', () => {
    test('should return API information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toHaveProperty('name', 'Menuz API');
      expect(response.body).toHaveProperty('version', '1.0.0');
      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('environment');
    });
  });

  describe('404 Handler', () => {
    test('should handle non-existent routes', async () => {
      const response = await request(app)
        .get('/api/non-existent-route')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'NotFound');
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toMatch(/Ruta GET \/api\/non-existent-route no encontrada/);
    });
  });
});
