import request from 'supertest';
import { describe, test, expect } from '@jest/globals';
import app from '../app';
import { authHelper } from './helpers/auth';

describe('Groups Endpoints', () => {
  describe('POST /api/groups/', () => {
    test('should create a group successfully', async () => {
      const user = await authHelper.createTestUser();

      const response = await request(app)
        .post('/api/groups/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send({ name: 'Mi Nuevo Grupo' })
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Grupo creado exitosamente');
      expect(response.body).toHaveProperty('group');
      expect(response.body.group.name).toBe('Mi Nuevo Grupo');
      expect(response.body.group._count.users).toBe(1);
    });

    test('should fail without authentication', async () => {
      const response = await request(app)
        .post('/api/groups/')
        .send({ name: 'Test Group' })
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Token de acceso requerido');
    });

    test('should fail with empty name', async () => {
      const user = await authHelper.createTestUser();

      const response = await request(app)
        .post('/api/groups/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send({ name: '' })
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should fail if user already belongs to a group', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const response = await request(app)
        .post('/api/groups/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send({ name: 'Another Group' })
        .expect(409);

      expect(response.body).toHaveProperty('message', 'Ya perteneces a un grupo. Debes salir del grupo actual primero');
    });
  });

  describe('GET /api/groups/', () => {
    test('should list all groups', async () => {
      const user = await authHelper.createTestUser();
      await authHelper.createTestGroup('Group 1');
      await authHelper.createTestGroup('Group 2');

      const response = await request(app)
        .get('/api/groups/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBe(2);
    });

    test('should support pagination', async () => {
      const user = await authHelper.createTestUser();
      
      // Create multiple groups
      for (let i = 1; i <= 15; i++) {
        await authHelper.createTestGroup(`Group ${i}`);
      }

      const response = await request(app)
        .get('/api/groups/?page=2&limit=5')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body.data.length).toBe(5);
      expect(response.body.pagination.page).toBe(2);
      expect(response.body.pagination.limit).toBe(5);
    });

    test('should support search', async () => {
      const user = await authHelper.createTestUser();
      await authHelper.createTestGroup('Familia García');
      await authHelper.createTestGroup('Casa Estudiantes');

      const response = await request(app)
        .get('/api/groups/?search=Familia')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].name).toBe('Familia García');
    });
  });

  describe('GET /api/groups/my-group', () => {
    test('should return user\'s group', async () => {
      const { user, group } = await authHelper.createUserWithGroup();

      const response = await request(app)
        .get('/api/groups/my-group')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body.id).toBe(group.id);
      expect(response.body.name).toBe(group.name);
      expect(response.body.users).toBeInstanceOf(Array);
      expect(response.body.users.length).toBe(1);
    });

    test('should fail if user has no group', async () => {
      const user = await authHelper.createTestUser();

      const response = await request(app)
        .get('/api/groups/my-group')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(403);

      expect(response.body).toHaveProperty('message', 'No perteneces a ningún grupo');
    });
  });

  describe('PUT /api/groups/my-group', () => {
    test('should update group successfully', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const response = await request(app)
        .put('/api/groups/my-group')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send({ name: 'Grupo Actualizado' })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Grupo actualizado exitosamente');
      expect(response.body.group.name).toBe('Grupo Actualizado');
    });

    test('should fail if user has no group', async () => {
      const user = await authHelper.createTestUser();

      const response = await request(app)
        .put('/api/groups/my-group')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send({ name: 'New Name' })
        .expect(403);

      expect(response.body).toHaveProperty('message', 'No perteneces a ningún grupo');
    });
  });

  describe('DELETE /api/groups/my-group', () => {
    test('should delete group when user is only member', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const response = await request(app)
        .delete('/api/groups/my-group')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Grupo eliminado exitosamente');
    });

    test('should fail if user has no group', async () => {
      const user = await authHelper.createTestUser();

      const response = await request(app)
        .delete('/api/groups/my-group')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(403);

      expect(response.body).toHaveProperty('message', 'No perteneces a ningún grupo');
    });
  });
});