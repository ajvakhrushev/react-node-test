if (!global.File) {
  // Polyfill the File object globally
  global.File = require('formdata-node').File;
}

const { Client } = require('@elastic/elasticsearch');
const createError = require('http-errors');
const { elastic, LIMIT } = require('../environment');

let client;

function runClient() {
  try {
    client = new Client({
      node: elastic.node,
      auth: {
        username: elastic.username,
        password: elastic.password,
      },
    });

    console.log(`Elasticsearch running on ${elastic.node}`);
  } catch (err) {
    console.error('Error initializing Elasticsearch client:', err);
    throw createError(500, 'Failed to initialize Elasticsearch client', {
      details: err.message
    });
  }
}

async function closeClient() {
  if (!client) {
    return;
  }

  try {
    await client.close();

    client = null;

    console.log('Elasticsearch client closed');
  } catch (err) {
    console.error('Error closing Elasticsearch client:', err);
    throw createError(500, 'Failed to close Elasticsearch client', {
      details: err.message
    });
  }
}

async function checkConnection() {
  try {
    const health = await client.cluster.health();
    console.log('Elasticsearch cluster health:', health);
  } catch (err) {
    console.error('Elasticsearch connection error:', err);
    throw createError(503, 'Elasticsearch connection error', {
      details: err.message
    });
  }
}

async function indexData(items) {
  try {
    for (const item of items) {
      await client.index({
        index: 'items',
        id: item.id,
        body: item,
      });
    }

    await client.indices.refresh({ index: 'items' });

    console.log('Data indexed successfully');
  } catch (err) {
    console.error('Error indexing data:', err);
    throw createError(500, 'Failed to index data in Elasticsearch', {
      details: err.message
    });
  }
}

async function searchItems(
  search,
  from = 0,
  size = LIMIT,
  order = ''
) {
  const sort = order ? [{ price: { order } }] : [];
  const query = search
    ? {
        multi_match: {
          query: search,
          fields: ['name', 'category'],
        },
      }
    : { match_all: {} };
  let response;

  try {
    response = await client.search({
      index: 'items',
      body: {
        query,
        sort,
        from,
        size,
      },
    });
  } catch (err) {
    console.error('Elasticsearch query error:', err);
    throw createError(500, 'Failed to execute Elasticsearch query', {
      details: err.message
    });
  }

  if (!response || !response.hits) {
    console.error('Unexpected Elasticsearch response:', response);
    throw createError(500, 'Elasticsearch response does not contain hits');
  }

  return {
    results: response.hits.hits.map((hit) => hit._source),
    total: response.hits.total.value,
  };
}

module.exports = {
  checkConnection,
  indexData,
  runClient,
  closeClient,
  searchItems,
};
