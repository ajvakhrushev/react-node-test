const express = require('express');
const fs = require('fs');
const path = require('path');
const { Worker } = require('worker_threads');
const router = express.Router();
const createError = require('http-errors');
const DATA_PATH = path.join(__dirname, '../../../data/items.json');
const WORKER_PATH = path.join(__dirname, '../statsWorker.js');

let cache = {
  stats: null,
  lastUpdated: null,
};

// Watch for file changes to invalidate the cache
fs.watch(DATA_PATH, () => {
  console.log('Data file changed. Invalidating cache.');
  cache = { stats: null, lastUpdated: null };
});

function clearCache() {
  console.log('Cache cleared.');
  cache = { stats: null, lastUpdated: null };
}

// GET /api/stats
router.get('/', (req, res, next) => {
  // Serve cached stats if available
  if (cache.stats) {
    console.log('Serving cached stats.');
    return res.json(cache.stats);
  }

  try {
    // Attempt to create the worker thread
    worker = new Worker(WORKER_PATH, {
      workerData: { filePath: DATA_PATH },
    });
  } catch (error) {
    console.error('Error creating worker thread:', error);

    return next(
      createError(500, 'Failed to create worker thread', {
        details: error.message,
      })
    );
  }

  worker.on('message', (stats) => {
    cache = {
      stats,
      lastUpdated: new Date(),
    };

    res.json(stats);
  });

  worker.on('error', (error) => {
    console.error('Worker error:', error);

    next(
      createError(500, 'Worker thread encountered an error', {
        details: error.message
      })
    );
  });

  worker.on('exit', (code) => {
    if (code !== 0) {
      console.error(`Worker stopped with exit code ${code}`);
    }

    next(createError(500, `Worker thread exited with code ${code}`));
  });
});

module.exports = {
  statsRouter: router,
  clearCache,
};
