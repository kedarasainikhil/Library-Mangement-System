const express = require('express');
const router = express.Router();
const {
  issueBook,
  getAllIssues,
  getActiveIssues,
} = require('../controllers/issueController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// All issue management requires Admin privileges
router.post('/', verifyToken, isAdmin, issueBook);
router.get('/', verifyToken, isAdmin, getAllIssues);
router.get('/active', verifyToken, isAdmin, getActiveIssues);

module.exports = router;
