const express = require('express');
const {
  getSalesOrders, getSalesOrderById, createSalesOrder, updateSalesOrder, deleteSalesOrder,
  confirmSalesOrder, deliverSalesOrder, cancelSalesOrder,
} = require('../controllers/salesController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', checkPermission('sales', 'view'), getSalesOrders);
router.get('/:id', checkPermission('sales', 'view'), getSalesOrderById);
router.post('/', checkPermission('sales', 'create'), createSalesOrder);
router.put('/:id', checkPermission('sales', 'edit'), updateSalesOrder);
router.delete('/:id', checkPermission('sales', 'delete'), deleteSalesOrder);
router.patch('/:id/confirm', checkPermission('sales', 'confirm'), confirmSalesOrder);
router.patch('/:id/deliver', checkPermission('sales', 'confirm'), deliverSalesOrder);
router.patch('/:id/cancel', checkPermission('sales', 'edit'), cancelSalesOrder);

module.exports = router;
