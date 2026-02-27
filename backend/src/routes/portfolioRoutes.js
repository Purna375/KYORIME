const express = require('express');
const router = express.Router();
const { generatePortfolio, getPortfolio } = require('../controllers/portfolioController');

// Public routes - no authentication required

const upload = require('multer')({ storage: require('multer').memoryStorage() });

// POST /api/portfolio/generate - Generate portfolio from form data or resume
router.post('/generate', upload.single('resume'), generatePortfolio);

// GET /api/portfolio/:id - Fetch portfolio by ID
router.get('/:id', getPortfolio);

module.exports = router;
