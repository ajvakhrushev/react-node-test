const request = require('supertest');
const express = require('express');
const { statsRouter, clearCache } = require('./stats');
const { errorMiddleware } = require('../middleware/errorHandler');

jest.mock('worker_threads'); // Mock the Worker class

const { Worker } = require('worker_threads');

const app = express();
app.use(express.json());
app.use('/api/stats', statsRouter);
app.use(errorMiddleware);

describe('GET /api/stats', () => {
  let mockWorker;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock the Worker class
    mockWorker = {
      on: jest.fn(),
      postMessage: jest.fn(),
      terminate: jest.fn(),
    };

    Worker.mockImplementation(() => mockWorker);
  });

  it('should create a worker thread and return stats', async () => {
    const mockStats = { totalItems: 100, averagePrice: 50 };

    // Simulate worker thread sending stats
    mockWorker.on.mockImplementation((event, callback) => {
      if (event === 'message') {
        callback(mockStats);
      }
    });

    const response = await request(app).get('/api/stats');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockStats);
    expect(Worker).toHaveBeenCalledWith(expect.any(String), {
      workerData: { filePath: expect.any(String) },
    });
  });

  it('should return cached stats if available', async () => {
    // Simulate cached stats
    const cachedStats = { totalItems: 100, averagePrice: 50 };

    const response = await request(app).get('/api/stats');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(cachedStats);
    expect(Worker).toHaveBeenCalledTimes(0);
    expect(mockWorker.on).not.toHaveBeenCalled();
  });

  it('should handle worker thread errors', async () => {
    clearCache();
    // Simulate worker thread error
    mockWorker.on.mockImplementation((event, callback) => {
      if (event === 'error') {
        callback(new Error('Worker thread error'));
      }
    });

    const response = await request(app).get('/api/stats');

    expect(response.status).toBe(500);
    expect(response.body).toHaveProperty('message', 'Worker thread encountered an error');
  });

  it('should handle worker thread exit with non-zero code', async () => {
    clearCache();
    // Simulate worker thread exiting with non-zero code
    mockWorker.on.mockImplementation((event, callback) => {
      if (event === 'exit') {
        callback(1); // Non-zero exit code
      }
    });

    const response = await request(app).get('/api/stats');

    expect(response.status).toBe(500);
    expect(response.body).toHaveProperty('message', 'Worker thread exited with code 1');
  });

  it('should handle errors when creating the worker thread', async () => {
    clearCache();
    // Simulate error when creating the worker thread
    Worker.mockImplementation(() => {
      throw new Error('Failed to create worker thread');
    });

    const response = await request(app).get('/api/stats');

    expect(response.status).toBe(500);
    expect(response.body).toHaveProperty('message', 'Failed to create worker thread');
  });

});
