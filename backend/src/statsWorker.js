const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');

const { filePath } = workerData;

// Read the file and perform the heavy calculation
fs.readFile(filePath, (err, raw) => {
  if (err) {
    parentPort.postMessage({ error: err.message });

    return;
  }

  try {
    const items = JSON.parse(raw);

    // Perform the heavy CPU calculation
    const stats = {
      total: items.length,
      averagePrice: items.reduce((acc, cur) => acc + cur.price, 0) / items.length,
    };

    parentPort.postMessage(stats);
  } catch (parseError) {
    parentPort.postMessage({ error: parseError.message });
  }
});
