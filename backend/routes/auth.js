const express = require('express');
const router = express.Router();

const {
  register,
  login,
  getMe,
  updatePassword,
  refresh,
  logout,
  logoutAll,
  createStaff,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');

const { protect, authorize } = require('../middleware/auth');
const {
  validateRegister,
  validateLogin,
} = require('../middleware/validate');
const {
  authLimiter,
  refreshLimiter,
} = require('../middleware/rateLimiter');

// Registration is intentionally not rate-limited during local development so repeated
// project testing does not lock the user out. Login remains protected by authLimiter.
router.post('/register', validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);
router.post('/refresh', refreshLimiter, refresh);

router.post('/logout', protect, logout);
router.post('/logout-all', protect, logoutAll);

router.get('/me', protect, getMe);

router.post(
  '/staff',
  protect,
  authorize('admin'),
  createStaff,
);

router.put(
  '/update-password',
  protect,
  updatePassword,
);

module.exports = router;
