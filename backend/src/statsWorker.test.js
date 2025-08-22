const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');

jest.mock('worker_threads', () => ({
  parentPort: {
    postMessage: jest.fn(),
  },
  workerData: {
    filePath: '/mock/path/to/file.json',
  },
}));

jest.mock('fs');

describe('statsWorker.js', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should calculate stats and post the result', () => {
    const mockItems = [
      { id: 1, price: 10 },
      { id: 2, price: 20 },
      { id: 3, price: 30 },
    ];
    const mockRawData = JSON.stringify(mockItems);

    fs.readFile.mockImplementation((filePath, callback) => {
      callback(null, mockRawData);
    });

    require('./statsWorker');

    expect(fs.readFile).toHaveBeenCalledWith(workerData.filePath, expect.any(Function));
    expect(parentPort.postMessage).toHaveBeenCalledWith({
      total: 3,
      averagePrice: 20, // (10 + 20 + 30) / 3 = 20
    });
  });

});