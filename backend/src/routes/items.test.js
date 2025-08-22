const request = require('supertest');
const express = require('express');
const itemsRouter = require('./items');
const { errorMiddleware } = require('../middleware/errorHandler');

jest.mock('../utils/elasticsearch');

const { searchItems } = require('../utils/elasticsearch');

const app = express();
app.use(express.json());
app.use('/api/items', itemsRouter);
app.use(errorMiddleware);

describe('GET /api/items', () => {
  beforeEach(() => {
    jest.clearAllMocks(); // Clear mocks before each test
  });

  it('should return a list of items with default offset and limit', async () => {
    // Mock the searchItems function to return sample data
    searchItems.mockResolvedValue({
      results: [
        { id: 1, name: 'Item 1', price: 10.5, category: 'Category 1' },
        { id: 2, name: 'Item 2', price: 20.0, category: 'Category 2' },
      ],
      total: 2,
    });

    const response = await request(app).get('/api/items');

    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(2);
    expect(response.body.items[0]).toHaveProperty('name', 'Item 1');
    expect(response.body.items[1]).toHaveProperty('price', 20.0);
    expect(response.body).toHaveProperty('total', 2);
  });

  it('should validate query parameters and return 400 for invalid input', async () => {
    const response = await request(app).get('/api/items?offset=-1');
// console.dir(response);
    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message', 'Validation failed');
  });

  it('should handle errors from the searchItems function', async () => {
    // Mock the searchItems function to throw an error
    searchItems.mockRejectedValue(new Error('Elasticsearch query failed'));

    const response = await request(app).get('/api/items');

    expect(response.status).toBe(500);
    expect(response.body).toHaveProperty('message', 'Elasticsearch query failed');
  });

  it('should support query parameters like offset, limit, and order', async () => {
    searchItems.mockResolvedValue({
      results: [
        { id: 1, name: 'Item 1', price: 10.5, category: 'Category 1' },
      ],
      total: 2,
    });

    const response = await request(app).get(
      '/api/items?offset=0&limit=1&order=asc'
    );

    expect(searchItems).toHaveBeenCalledWith(undefined, 0, 1, 'asc');
    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).toHaveProperty('name', 'Item 1');
  });

  it('should handle search queries (q parameter)', async () => {
    searchItems.mockResolvedValue({
      results: [
        { id: 3, name: 'Search Result', price: 15.0, category: 'Category 3' },
      ],
      total: 1,
    });

    const response = await request(app).get('/api/items?q=search');

    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).toHaveProperty('name', 'Search Result');
  });
});
