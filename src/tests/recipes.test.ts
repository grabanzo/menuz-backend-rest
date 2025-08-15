import request from 'supertest';
import { describe, test, expect } from '@jest/globals';
import app from '../app';
import { authHelper } from './helpers/auth';

describe('Recipes Endpoints', () => {
  const sampleRecipe = {
    name: 'Paella Valenciana',
    description: 'Auténtica paella valenciana',
    instructions: 'Cocinar con amor...',
    ingredients: [
      { name: 'Arroz', quantity: '400', unit: 'gramos' },
      { name: 'Pollo', quantity: '1', unit: 'pieza', notes: 'troceado' },
    ],
  };

  describe('POST /api/recipes/', () => {
    test('should create a recipe successfully', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const response = await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(sampleRecipe)
        .expect(201);

      expect(response.body.name).toBe(sampleRecipe.name);
      expect(response.body.description).toBe(sampleRecipe.description);
      expect(response.body.ingredients).toHaveLength(2);
      expect(response.body.group).toHaveProperty('id');
    });

    test('should fail without group membership', async () => {
      const user = await authHelper.createTestUser();

      const response = await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(sampleRecipe)
        .expect(403);

      expect(response.body).toHaveProperty('message', 'Debes pertenecer a un grupo para acceder a este recurso');
    });

    test('should fail without authentication', async () => {
      await request(app)
        .post('/api/recipes/')
        .send(sampleRecipe)
        .expect(401);
    });

    test('should fail with invalid ingredients', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const invalidRecipe = {
        ...sampleRecipe,
        ingredients: [
          { name: '', quantity: '400', unit: 'gramos' }, // Empty name
        ],
      };

      const response = await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(invalidRecipe)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    test('should fail without ingredients', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const invalidRecipe = {
        name: 'Test Recipe',
        ingredients: [], // Empty ingredients
      };

      const response = await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(invalidRecipe)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/recipes/', () => {
    test('should return recipes for user\'s group', async () => {
      const { user } = await authHelper.createUserWithGroup();

      // Create recipe
      await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(sampleRecipe);

      const response = await request(app)
        .get('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].name).toBe(sampleRecipe.name);
    });

    test('should support search functionality', async () => {
      const { user } = await authHelper.createUserWithGroup();

      // Create multiple recipes
      await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(sampleRecipe);

      await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send({
          ...sampleRecipe,
          name: 'Gazpacho Andaluz',
          description: 'Sopa fría de verano',
        });

      const response = await request(app)
        .get('/api/recipes/?search=Gazpacho')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].name).toBe('Gazpacho Andaluz');
    });

    test('should fail without group membership', async () => {
      const user = await authHelper.createTestUser();

      await request(app)
        .get('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(403);
    });
  });

  describe('GET /api/recipes/:id', () => {
    test('should return specific recipe', async () => {
      const { user } = await authHelper.createUserWithGroup();

      // Create recipe
      const createResponse = await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(sampleRecipe);

      const recipeId = createResponse.body.id;

      const response = await request(app)
        .get(`/api/recipes/${recipeId}`)
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body.id).toBe(recipeId);
      expect(response.body.name).toBe(sampleRecipe.name);
    });

    test('should fail for non-existent recipe', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const response = await request(app)
        .get('/api/recipes/non-existent-id')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(404);

      expect(response.body).toHaveProperty('message', 'Receta no encontrada');
    });
  });

  describe('PUT /api/recipes/:id', () => {
    test('should update recipe successfully', async () => {
      const { user } = await authHelper.createUserWithGroup();

      // Create recipe
      const createResponse = await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(sampleRecipe);

      const recipeId = createResponse.body.id;

      const updateData = {
        name: 'Paella Mixta',
        description: 'Paella con mariscos y pollo',
      };

      const response = await request(app)
        .put(`/api/recipes/${recipeId}`)
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(updateData)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.description).toBe(updateData.description);
    });

    test('should fail for non-existent recipe', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const response = await request(app)
        .put('/api/recipes/non-existent-id')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send({ name: 'Updated Name' })
        .expect(404);

      expect(response.body).toHaveProperty('message', 'Receta no encontrada');
    });
  });

  describe('DELETE /api/recipes/:id', () => {
    test('should delete recipe successfully', async () => {
      const { user } = await authHelper.createUserWithGroup();

      // Create recipe
      const createResponse = await request(app)
        .post('/api/recipes/')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .send(sampleRecipe);

      const recipeId = createResponse.body.id;

      const response = await request(app)
        .delete(`/api/recipes/${recipeId}`)
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Receta eliminada exitosamente');

      // Verify recipe is deleted
      await request(app)
        .get(`/api/recipes/${recipeId}`)
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(404);
    });

    test('should fail for non-existent recipe', async () => {
      const { user } = await authHelper.createUserWithGroup();

      const response = await request(app)
        .delete('/api/recipes/non-existent-id')
        .set(authHelper.getAuthHeaders(user.accessToken))
        .expect(404);

      expect(response.body).toHaveProperty('message', 'Receta no encontrada');
    });
  });
});