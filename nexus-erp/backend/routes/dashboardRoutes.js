const express = require('express');
const { getDashboard } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(protect);
router.get('/', checkPermission('dashboard', 'view'), getDashboard);

module.exports = router;
