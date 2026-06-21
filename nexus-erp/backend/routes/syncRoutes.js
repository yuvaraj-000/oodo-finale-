const express = require('express');
const { getSync, postSync } = require('../controllers/syncController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getSync);
router.post('/', postSync);

module.exports = router;
