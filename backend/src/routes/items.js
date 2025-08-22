const express = require('express');
const fs = require('fs');
const createError = require('http-errors');
const { searchItems } = require('../utils/elasticsearch');
const Joi = require('joi');
const { readData, writeData } = require('../utils/data');
const { LIMIT } = require('../environment');
const router = express.Router();

const itemSchema = Joi.object({
  // Name must be a string between 1 and 100 characters
  name: Joi.string().trim().min(3).max(100).required(),
  // Price must be a positive number with up to 2 decimal places
  price: Joi.number().positive().precision(2).required(),
  // Category must be a string between 1 and 50 characters
  category: Joi.string().trim().min(3).max(50).required(),
});

const querySchema = Joi.object({
  // Offset must be a zero or positive integer
  offset: Joi.number().integer().min(0).default(0),
  // Limit must be a zero or positive integer
  limit: Joi.number().integer().min(0).default(LIMIT),
  // Query string is optional  
  q: Joi.string().optional(),
  // Order can be 'asc' or 'desc'
  order: Joi.string().valid('asc', 'desc').optional(),
});

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const { error, value } = querySchema.validate(req.query, { abortEarly: false });

    if (error) {
      throw createError(400, 'Validation failed', {
        details: error.details.map((detail) => detail.message),
      });
    }

    const { offset, limit, q, order } = value;
    const { results, total } = await searchItems(
      q,
      offset,
      limit,
      order
    );

    const response = {
      total,
      offset,
      limit,
      items: results,
    };

    res.json(response);
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readData();
    const id = parseInt(req.params.id, 10);
    const item = data.find((i) => i.id === id);

    if (!item) {
      throw createError(404, 'Item not found', {
        details: { id },
      });
    }

    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const { error, value } = itemSchema.validate(req.body, { abortEarly: false });

    if (error) {
      throw createError(400, 'Validation failed', {
        details: error.details.map((detail) => detail.message),
      });
    }

    const item = value;
    const data = await readData();

    item.id = Date.now();

    data.push(item);

    await writeData(data);

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
