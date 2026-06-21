const express = require('express');
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct, archiveProduct } = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(protect);

router.get('/', checkPermission('products', 'view'), getProducts);
router.get('/:id', checkPermission('products', 'view'), getProductById);
router.post('/', checkPermission('products', 'create'), createProduct);
router.put('/:id', checkPermission('products', 'edit'), updateProduct);
router.delete('/:id', checkPermission('products', 'delete'), deleteProduct);
router.patch('/:id/archive', checkPermission('products', 'edit'), archiveProduct);

module.exports = router;
