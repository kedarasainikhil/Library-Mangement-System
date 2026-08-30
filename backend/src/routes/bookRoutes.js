const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getCategories,
} = require('../controllers/bookController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Public / Authenticated catalog endpoints
router.get('/categories', getCategories);
router.get('/', getAllBooks);
router.get('/search', getAllBooks);
router.get('/:id', getBookById);

// Admin-only management endpoints
router.post('/', verifyToken, isAdmin, createBook);
router.put('/:id', verifyToken, isAdmin, updateBook);
router.delete('/:id', verifyToken, isAdmin, deleteBook);

module.exports = router;
