const express = require('express');
const {
  getPurchaseOrders, getPurchaseOrderById, createPurchaseOrder, updatePurchaseOrder,
  deletePurchaseOrder, confirmPurchaseOrder, receivePurchaseOrder, cancelPurchaseOrder,
} = require('../controllers/purchaseController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', checkPermission('purchase', 'view'), getPurchaseOrders);
router.get('/:id', checkPermission('purchase', 'view'), getPurchaseOrderById);
router.post('/', checkPermission('purchase', 'create'), createPurchaseOrder);
router.put('/:id', checkPermission('purchase', 'edit'), updatePurchaseOrder);
router.delete('/:id', checkPermission('purchase', 'delete'), deletePurchaseOrder);
router.patch('/:id/confirm', checkPermission('purchase', 'confirm'), confirmPurchaseOrder);
router.patch('/:id/receive', checkPermission('purchase', 'receive'), receivePurchaseOrder);
router.patch('/:id/cancel', checkPermission('purchase', 'edit'), cancelPurchaseOrder);

module.exports = router;
