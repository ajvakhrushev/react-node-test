const express = require('express');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const itemsRouter = require('./routes/items');
const { statsRouter } = require('./routes/stats');
const {
  checkConnection,
  closeClient,
  runClient,
  indexData,
} = require('./utils/elasticsearch');
const { readData } = require('./utils/data');
const cors = require('cors');
const { getCookie, notFound, errorMiddleware } = require('./middleware/errorHandler');

const app = express();
const port = process.env.PORT || 3001;

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.',
});

app.use(compression());
app.use(cors({ origin: 'http://localhost:3000' }));
// Basic middleware
app.use(express.json());
app.use(morgan('dev'));
app.use(limiter);
// Cache static files for 1 day
app.use(express.static('public', { maxAge: '1d' }));

// Routes
app.use('/api/items', itemsRouter);
app.use('/api/stats', statsRouter);

// Not Found
app.use('*', notFound);
app.use(errorMiddleware);

async function setupSearchClient() {
  await runClient();
  await checkConnection();

  const data = await readData();

  indexData(data);
}

process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');

  await closeClient();

  process.exit(0);
});

getCookie();

setupSearchClient()
  .then(() => {
    app.listen(port, () =>
      console.log('Backend running on http://localhost:' + port)
    );
    console.log('Elasticsearch client and data indexing complete');
  })
  .catch((err) => {
    console.error('Error initializing Elasticsearch client:', err);
    process.exit(1);
  });
