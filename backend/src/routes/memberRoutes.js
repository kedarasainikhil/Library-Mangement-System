const express = require('express');
const router = express.Router();
const {
  getAllMembers,
  getMemberById,
  createMember,
  updateMember,
  toggleMemberStatus,
  deleteMember,
  getMyIssuedBooks,
  getMyHistory,
  getMyFines,
} = require('../controllers/memberController');
const { verifyToken, isAdmin, isMember } = require('../middleware/auth');

// Logged-in Member Portal Endpoints
router.get('/me/books', verifyToken, isMember, getMyIssuedBooks);
router.get('/me/history', verifyToken, isMember, getMyHistory);
router.get('/me/fines', verifyToken, isMember, getMyFines);

// Admin-only Member Management Endpoints
router.get('/', verifyToken, isAdmin, getAllMembers);
router.post('/', verifyToken, isAdmin, createMember);
router.get('/:id', verifyToken, isAdmin, getMemberById);
router.put('/:id', verifyToken, isAdmin, updateMember);
router.put('/:id/toggle-status', verifyToken, isAdmin, toggleMemberStatus);
router.delete('/:id', verifyToken, isAdmin, deleteMember);

module.exports = router;
