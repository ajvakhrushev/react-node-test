const fs = require('fs');
const path = require('path');
const createError = require('http-errors');
const { readData, writeData } = require('./data');

jest.mock('fs', () => ({
  promises: {
    readFile: jest.fn(),
    writeFile: jest.fn(),
  },
}));

describe('data.js', () => {
  const mockDataPath = path.join(__dirname, '../../../data/items.json');
  const mockData = [
    { id: 1, name: 'Item 1', price: 10.5 },
    { id: 2, name: 'Item 2', price: 20.0 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('readData', () => {
    it('should read and parse data successfully', async () => {
      const mockRawData = JSON.stringify(mockData);
      fs.promises.readFile = jest.fn().mockResolvedValue(mockRawData);

      const result = await readData();

      expect(fs.promises.readFile).toHaveBeenCalledWith(mockDataPath, 'utf-8');
      expect(result).toEqual(mockData);
    });

    it('should throw an error if reading data fails', async () => {
      const mockError = new Error('File not found');
      fs.promises.readFile = jest.fn().mockRejectedValue(mockError);

      await expect(readData()).rejects.toThrowError(
        createError(500, 'Failed to read data', { details: mockError.message })
      );

      expect(fs.promises.readFile).toHaveBeenCalledWith(mockDataPath, 'utf-8');
    });

    it('should throw an error if JSON parsing fails', async () => {
      const invalidJson = '{ invalid json }';
      fs.promises.readFile = jest.fn().mockResolvedValue(invalidJson);

      await expect(readData()).rejects.toThrowError(SyntaxError);

      expect(fs.promises.readFile).toHaveBeenCalledWith(mockDataPath, 'utf-8');
    });
  });

  describe('writeData', () => {
    it('should write data successfully', async () => {
      fs.promises.writeFile = jest.fn().mockResolvedValue();

      await writeData(mockData);

      expect(fs.promises.writeFile).toHaveBeenCalledWith(
        mockDataPath,
        JSON.stringify(mockData, null, null)
      );
    });

    it('should throw an error if writing data fails', async () => {
      const mockError = new Error('Permission denied');
      fs.promises.writeFile = jest.fn().mockRejectedValue(mockError);

      await expect(writeData(mockData)).rejects.toThrowError(
        createError(500, 'Failed to write data', { details: mockError.message })
      );

      expect(fs.promises.writeFile).toHaveBeenCalledWith(
        mockDataPath,
        JSON.stringify(mockData, null, null)
      );
    });
  });
});
