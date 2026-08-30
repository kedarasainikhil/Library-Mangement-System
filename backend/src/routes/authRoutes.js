const express = require('express');
const router = express.Router();
const {
  adminLogin,
  memberLogin,
  registerMember,
  getCurrentUser,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

// Public Auth Endpoints
router.post('/admin/login', adminLogin);
router.post('/member/login', memberLogin);
router.post('/register', registerMember);

// Protected Auth Endpoints
router.get('/me', verifyToken, getCurrentUser);
router.put('/profile', verifyToken, updateProfile);
router.put('/change-password', verifyToken, changePassword);

module.exports = router;
