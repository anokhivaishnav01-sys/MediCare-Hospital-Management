const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateProfile, toggleUserStatus, deleteUser, getDashboardStats } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// FIX: /stats and /profile MUST come before /:id to avoid Express matching them as dynamic params
router.get('/stats', protect, authorize('admin'), getDashboardStats);
router.put('/profile', protect, updateProfile);  // FIXED: was after /:id routes

router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', protect, authorize('admin'), getUserById);
router.put('/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
