const express = require('express');
const router = express.Router();
const { generatePortfolio, getPortfolio } = require('../controllers/portfolioController');

// Public routes - no authentication required

// POST /api/portfolio/generate - Generate portfolio from form data
router.post('/generate', generatePortfolio);

// GET /api/portfolio/:id - Fetch portfolio by ID
router.get('/:id', getPortfolio);

module.exports = router;
