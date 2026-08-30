const express = require('express');
const router = express.Router();
const {
  calculateFinePreview,
  processReturn,
  updateFinePaymentStatus,
} = require('../controllers/returnController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Return management (Admin)
router.get('/preview/:issue_id', verifyToken, isAdmin, calculateFinePreview);
router.post('/:issue_id', verifyToken, isAdmin, processReturn);
router.put('/:issue_id/fine-status', verifyToken, isAdmin, updateFinePaymentStatus);

module.exports = router;
