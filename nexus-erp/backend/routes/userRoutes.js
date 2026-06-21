const express = require('express');
const {
  getUsers, getUserById, createUser, updateUser, updateUserStatus, updateUserPermissions, deleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

const router = express.Router();
router.use(protect);
router.use(adminOnly);

router.get('/', getUsers);
router.get('/:id', getUserById);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.patch('/:id/status', updateUserStatus);
router.patch('/:id/permissions', updateUserPermissions);

module.exports = router;
