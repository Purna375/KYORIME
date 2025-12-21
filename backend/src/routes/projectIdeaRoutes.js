const express = require('express');
const router = express.Router();
const { generateProjectIdeas } = require('../controllers/projectIdeaController');

// POST /api/project-ideas/generate - Generate project ideas
router.post('/generate', generateProjectIdeas);

module.exports = router;
