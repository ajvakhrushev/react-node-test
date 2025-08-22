const createError = require('http-errors');
const { Client } = require('@elastic/elasticsearch');
const {
  runClient,
  closeClient,
  checkConnection,
  indexData,
  searchItems,
} = require('./elasticsearch');

jest.mock('@elastic/elasticsearch', () => {
  const mockClient = {
    cluster: {
      health: jest.fn(),
    },
    index: jest.fn(),
    indices: {
      refresh: jest.fn(),
    },
    search: jest.fn(),
    close: jest.fn(),
  };

  return {
    Client: jest.fn(() => mockClient),
  };
});

const mockClient = new Client();

describe('Elasticsearch Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('runClient', () => {
    it('should initialize the Elasticsearch client successfully', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      runClient();

      expect(Client).toHaveBeenCalledWith({
        node: expect.any(String),
        auth: {
          username: expect.any(String),
          password: expect.any(String),
        },
      });
      expect(consoleLogSpy).toHaveBeenCalledWith(
        expect.stringContaining('Elasticsearch running on')
      );

      consoleLogSpy.mockRestore();
    });

    it('should throw an error if the client initialization fails', () => {
      Client.mockImplementation(() => {
        throw new Error('Initialization error');
      });

      expect(() => runClient()).toThrowError(
        createError(500, 'Failed to initialize Elasticsearch client', {
          details: 'Initialization error',
        })
      );
    });
  });

  describe('checkConnection', () => {
    it('should check the Elasticsearch cluster health successfully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockHealth = { status: 'green' };
      mockClient.cluster.health.mockResolvedValue(mockHealth);

      await checkConnection();

      expect(mockClient.cluster.health).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Elasticsearch cluster health:',
        mockHealth
      );

      consoleLogSpy.mockRestore();
    });

    it('should throw an error if the cluster health check fails', async () => {
      mockClient.cluster.health.mockRejectedValue(
        new Error('Connection error')
      );

      await expect(checkConnection()).rejects.toThrowError(
        createError(503, 'Elasticsearch connection error', {
          details: 'Connection error',
        })
      );
    });
  });

  describe('indexData', () => {
    it('should index data successfully', async () => {
      const items = [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' },
      ];

      await indexData(items);

      expect(mockClient.index).toHaveBeenCalledTimes(items.length);
      items.forEach((item, index) => {
        expect(mockClient.index).toHaveBeenNthCalledWith(index + 1, {
          index: 'items',
          id: item.id,
          body: item,
        });
      });
      expect(mockClient.indices.refresh).toHaveBeenCalledWith({
        index: 'items',
      });
    });

    it('should throw an error if indexing data fails', async () => {
      mockClient.index.mockRejectedValue(new Error('Indexing error'));

      const items = [{ id: 1, name: 'Item 1' }];

      await expect(indexData(items)).rejects.toThrowError(
        createError(500, 'Failed to index data in Elasticsearch', {
          details: 'Indexing error',
        })
      );
    });
  });

  describe('searchItems', () => {
    it('should search items successfully with default parameters', async () => {
      const mockResponse = {
        hits: {
          hits: [
            { _source: { id: 1, name: 'Item 1' } },
            { _source: { id: 2, name: 'Item 2' } },
          ],
          total: { value: 2 },
        },
      };
      mockClient.search.mockResolvedValue(mockResponse);

      const result = await searchItems();

      expect(mockClient.search).toHaveBeenCalledWith({
        index: 'items',
        body: {
          query: { match_all: {} },
          sort: [],
          from: 0,
          size: expect.any(Number),
        },
      });
      expect(result).toEqual({
        results: [
          { id: 1, name: 'Item 1' },
          { id: 2, name: 'Item 2' },
        ],
        total: 2,
      });
    });

    it('should search items with specific parameters', async () => {
      const mockResponse = {
        hits: {
          hits: [{ _source: { id: 3, name: 'Search Result' } }],
          total: { value: 1 },
        },
      };
      mockClient.search.mockResolvedValue(mockResponse);

      const result = await searchItems('search', 10, 5, 'asc');

      expect(mockClient.search).toHaveBeenCalledWith({
        index: 'items',
        body: {
          query: {
            multi_match: {
              query: 'search',
              fields: ['name', 'category'],
            },
          },
          sort: [{ price: { order: 'asc' } }],
          from: 10,
          size: 5,
        },
      });
      expect(result).toEqual({
        results: [{ id: 3, name: 'Search Result' }],
        total: 1,
      });
    });

    it('should throw an error if the search query fails', async () => {
      mockClient.search.mockRejectedValue(new Error('Search error'));

      await expect(searchItems()).rejects.toThrowError(
        createError(500, 'Failed to execute Elasticsearch query', {
          details: 'Search error',
        })
      );
    });

    it('should throw an error if the response does not contain hits', async () => {
      const mockResponse = {};
      mockClient.search.mockResolvedValue(mockResponse);

      await expect(searchItems()).rejects.toThrowError(
        createError(500, 'Elasticsearch response does not contain hits')
      );
    });
  });
  
  describe('closeClient', () => {
    it('should close the Elasticsearch client successfully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      await closeClient();

      expect(mockClient.close).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Elasticsearch client closed'
      );

      consoleLogSpy.mockRestore();
    });

    it('should do nothing if the client is not initialized', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      // Simulate client not being initialized
      mockClient.close.mockClear();

      await closeClient();

      expect(mockClient.close).not.toHaveBeenCalled();
      expect(consoleLogSpy).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });
  });
});
