const express = require('express');
const {
  getManufacturingOrders, getManufacturingOrderById, createManufacturingOrder, updateManufacturingOrder,
  deleteManufacturingOrder, confirmManufacturingOrder, startManufacturingOrder,
  produceManufacturingOrder, cancelManufacturingOrder,
} = require('../controllers/manufacturingController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', checkPermission('manufacturing', 'view'), getManufacturingOrders);
router.get('/:id', checkPermission('manufacturing', 'view'), getManufacturingOrderById);
router.post('/', checkPermission('manufacturing', 'create'), createManufacturingOrder);
router.put('/:id', checkPermission('manufacturing', 'edit'), updateManufacturingOrder);
router.delete('/:id', checkPermission('manufacturing', 'delete'), deleteManufacturingOrder);
router.patch('/:id/confirm', checkPermission('manufacturing', 'confirm'), confirmManufacturingOrder);
router.patch('/:id/start', checkPermission('manufacturing', 'confirm'), startManufacturingOrder);
router.patch('/:id/produce', checkPermission('manufacturing', 'produce'), produceManufacturingOrder);
router.patch('/:id/cancel', checkPermission('manufacturing', 'edit'), cancelManufacturingOrder);

module.exports = router;
