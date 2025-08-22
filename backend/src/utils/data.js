const fs = require('fs');
const path = require('path');
const createError = require('http-errors');

const DATA_PATH = path.join(__dirname, '../../../data/items.json');

async function readData() {
  let raw = '';

  try {
    raw = await fs.promises.readFile(DATA_PATH, 'utf-8');
  } catch (err) {
    console.error('Error reading data:', err);
    throw createError(500, 'Failed to read data', { details: err.message });
  }

  return JSON.parse(raw);
}

async function writeData(data) {
  try {
    await fs.promises.writeFile(DATA_PATH, JSON.stringify(data, null, null));
  } catch (err) {
    console.error('Error writing data:', err);
    throw createError(500, 'Failed to write data', { details: err.message });
  }
}

module.exports = {
  readData,
  writeData,
};
