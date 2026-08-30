const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getDetailedReports,
  exportCsvData,
} = require('../controllers/reportController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/dashboard', verifyToken, isAdmin, getDashboardStats);
router.get('/detailed', verifyToken, isAdmin, getDetailedReports);
router.get('/export/:type', verifyToken, isAdmin, exportCsvData);

module.exports = router;
