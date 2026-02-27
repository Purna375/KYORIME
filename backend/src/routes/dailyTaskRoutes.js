const express = require('express');
const router = express.Router();
const dailyTaskController = require('../controllers/dailyTaskController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, dailyTaskController.getDailyTasks);
router.post('/generate', authenticateToken, dailyTaskController.generateTasks);
router.get('/:taskId', authenticateToken, dailyTaskController.getTaskDetail);
router.post('/:taskId/complete', authenticateToken, dailyTaskController.completeTask);

module.exports = router;
