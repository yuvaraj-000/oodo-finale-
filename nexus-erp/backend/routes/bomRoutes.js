const express = require('express');
const {
  getBOMs, getBOMById, createBOM, updateBOM, deleteBOM, activateBOM, archiveBOM,
} = require('../controllers/bomController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', checkPermission('boms', 'view'), getBOMs);
router.get('/:id', checkPermission('boms', 'view'), getBOMById);
router.post('/', checkPermission('boms', 'create'), createBOM);
router.put('/:id', checkPermission('boms', 'edit'), updateBOM);
router.delete('/:id', checkPermission('boms', 'delete'), deleteBOM);
router.patch('/:id/activate', checkPermission('boms', 'edit'), activateBOM);
router.patch('/:id/archive', checkPermission('boms', 'edit'), archiveBOM);

module.exports = router;
