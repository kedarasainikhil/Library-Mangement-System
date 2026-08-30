const db = require('../config/db');

// Get all books with filtering, searching, sorting, and pagination
const getAllBooks = async (req, res, next) => {
  try {
    const { search, category, availability, sort, page = 1, limit = 50 } = req.query;

    let books = [];
    if (db.isMySqlConnected()) {
      let sql = `
        SELECT b.*, c.category_name, 
               (b.quantity - b.available_quantity) as issued_quantity
        FROM books b
        LEFT JOIN categories c ON b.category_id = c.category_id
        WHERE 1=1
      `;
      const params = [];

      if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`;
        sql += ` AND (b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ? OR b.publisher LIKE ?)`;
        params.push(searchTerm, searchTerm, searchTerm, searchTerm);
      }

      if (category && category !== 'All' && category !== '') {
        sql += ` AND (b.category = ? OR b.category_id = ?)`;
        params.push(category, category);
      }

      if (availability === 'available') {
        sql += ` AND b.available_quantity > 0`;
      } else if (availability === 'unavailable') {
        sql += ` AND b.available_quantity = 0`;
      }

      // Sorting
      if (sort === 'title_asc') sql += ` ORDER BY b.title ASC`;
      else if (sort === 'title_desc') sql += ` ORDER BY b.title DESC`;
      else if (sort === 'year_desc') sql += ` ORDER BY b.publication_year DESC`;
      else if (sort === 'year_asc') sql += ` ORDER BY b.publication_year ASC`;
      else if (sort === 'available_desc') sql += ` ORDER BY b.available_quantity DESC`;
      else sql += ` ORDER BY b.book_id DESC`;

      books = await db.query(sql, params);
    } else {
      const store = db.getMemoryStore();
      books = store.books.map((b) => ({
        ...b,
        issued_quantity: b.quantity - b.available_quantity,
      }));

      // Search
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        books = books.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.author.toLowerCase().includes(q) ||
            b.isbn.toLowerCase().includes(q) ||
            (b.publisher && b.publisher.toLowerCase().includes(q))
        );
      }

      // Category
      if (category && category !== 'All' && category !== '') {
        books = books.filter(
          (b) => b.category === category || String(b.category_id) === String(category)
        );
      }

      // Availability
      if (availability === 'available') {
        books = books.filter((b) => b.available_quantity > 0);
      } else if (availability === 'unavailable') {
        books = books.filter((b) => b.available_quantity === 0);
      }

      // Sorting
      if (sort === 'title_asc') books.sort((a, b) => a.title.localeCompare(b.title));
      else if (sort === 'title_desc') books.sort((a, b) => b.title.localeCompare(a.title));
      else if (sort === 'year_desc') books.sort((a, b) => (b.publication_year || 0) - (a.publication_year || 0));
      else if (sort === 'year_asc') books.sort((a, b) => (a.publication_year || 0) - (b.publication_year || 0));
      else if (sort === 'available_desc') books.sort((a, b) => b.available_quantity - a.available_quantity);
      else books.sort((a, b) => b.book_id - a.book_id);
    }

    const total = books.length;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedBooks = books.slice(startIndex, startIndex + limitNum);

    return res.status(200).json({
      success: true,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      books: paginatedBooks,
    });
  } catch (error) {
    next(error);
  }
};

// Get single book details by ID
const getBookById = async (req, res, next) => {
  try {
    const { id } = req.params;

    let book = null;
    let issues = [];

    if (db.isMySqlConnected()) {
      const bookRows = await db.query(
        `SELECT b.*, c.category_name, 
                (b.quantity - b.available_quantity) as issued_quantity
         FROM books b
         LEFT JOIN categories c ON b.category_id = c.category_id
         WHERE b.book_id = ?`,
        [id]
      );

      if (!bookRows || bookRows.length === 0) {
        return res.status(404).json({ success: false, message: 'Book not found.' });
      }
      book = bookRows[0];

      // Recent issues for this book
      issues = await db.query(
        `SELECT bi.*, m.name as member_name, m.member_code, m.email as member_email
         FROM book_issues bi
         JOIN members m ON bi.member_id = m.member_id
         WHERE bi.book_id = ?
         ORDER BY bi.issue_date DESC LIMIT 10`,
        [id]
      );
    } else {
      const store = db.getMemoryStore();
      book = store.books.find((b) => b.book_id === Number(id));
      if (!book) {
        return res.status(404).json({ success: false, message: 'Book not found.' });
      }
      book = { ...book, issued_quantity: book.quantity - book.available_quantity };

      issues = store.book_issues
        .filter((i) => i.book_id === Number(id))
        .map((i) => {
          const m = store.members.find((mem) => mem.member_id === i.member_id) || {};
          return {
            ...i,
            member_name: m.name || 'Unknown',
            member_code: m.member_code || '',
            member_email: m.email || '',
          };
        });
    }

    return res.status(200).json({
      success: true,
      book,
      recentIssues: issues,
    });
  } catch (error) {
    next(error);
  }
};

// Create new book (Admin only)
const createBook = async (req, res, next) => {
  try {
    const {
      isbn,
      title,
      author,
      category,
      category_id,
      publisher,
      publication_year,
      quantity = 1,
      shelf_location,
      description,
    } = req.body;

    if (!isbn || !title || !author || !shelf_location) {
      return res.status(400).json({
        success: false,
        message: 'ISBN, Title, Author, and Shelf Location are required fields.',
      });
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    // Check duplicate ISBN
    const existing = await db.query('SELECT book_id FROM books WHERE isbn = ?', [isbn.trim()]);
    if (existing && existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: `A book with ISBN "${isbn.trim()}" already exists in the catalog.`,
      });
    }

    const catName = category ? category.trim() : 'General';
    const catId = category_id ? parseInt(category_id, 10) : null;

    const result = await db.query(
      `INSERT INTO books (isbn, title, author, category, category_id, publisher, publication_year, quantity, available_quantity, shelf_location, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        isbn.trim(),
        title.trim(),
        author.trim(),
        catName,
        catId,
        publisher ? publisher.trim() : '',
        publication_year ? parseInt(publication_year, 10) : null,
        qty,
        qty, // initially all are available
        shelf_location.trim().toUpperCase(),
        description ? description.trim() : '',
      ]
    );

    return res.status(201).json({
      success: true,
      message: `Book "${title.trim()}" added to library catalog successfully!`,
      book_id: result.insertId,
    });
  } catch (error) {
    next(error);
  }
};

// Update book details (Admin only)
const updateBook = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      isbn,
      title,
      author,
      category,
      category_id,
      publisher,
      publication_year,
      quantity,
      shelf_location,
      description,
    } = req.body;

    const existingRows = await db.query('SELECT * FROM books WHERE book_id = ?', [id]);
    if (!existingRows || existingRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Book not found.' });
    }

    const current = existingRows[0];
    const newQty = quantity !== undefined ? Math.max(1, parseInt(quantity, 10)) : current.quantity;
    const issuedCount = current.quantity - current.available_quantity;

    if (newQty < issuedCount) {
      return res.status(400).json({
        success: false,
        message: `Cannot decrease total quantity to ${newQty} because ${issuedCount} copies are currently issued to members.`,
      });
    }

    // Check ISBN collision if changed
    if (isbn && isbn.trim() !== current.isbn) {
      const isbnConflict = await db.query('SELECT book_id FROM books WHERE isbn = ? AND book_id != ?', [
        isbn.trim(),
        id,
      ]);
      if (isbnConflict && isbnConflict.length > 0) {
        return res.status(409).json({
          success: false,
          message: `ISBN "${isbn.trim()}" is already assigned to another book.`,
        });
      }
    }

    const updatedAvailQty = newQty - issuedCount;

    if (db.isMySqlConnected()) {
      await db.query(
        `UPDATE books SET 
           isbn = ?, title = ?, author = ?, category = ?, category_id = ?, 
           publisher = ?, publication_year = ?, quantity = ?, available_quantity = ?, 
           shelf_location = ?, description = ?
         WHERE book_id = ?`,
        [
          isbn ? isbn.trim() : current.isbn,
          title ? title.trim() : current.title,
          author ? author.trim() : current.author,
          category ? category.trim() : current.category,
          category_id !== undefined ? category_id : current.category_id,
          publisher ? publisher.trim() : current.publisher,
          publication_year ? parseInt(publication_year, 10) : current.publication_year,
          newQty,
          updatedAvailQty,
          shelf_location ? shelf_location.trim().toUpperCase() : current.shelf_location,
          description !== undefined ? description.trim() : current.description,
          id,
        ]
      );
    } else {
      const store = db.getMemoryStore();
      const b = store.books.find((item) => item.book_id === Number(id));
      if (b) {
        b.isbn = isbn ? isbn.trim() : b.isbn;
        b.title = title ? title.trim() : b.title;
        b.author = author ? author.trim() : b.author;
        b.category = category ? category.trim() : b.category;
        b.category_id = category_id !== undefined ? category_id : b.category_id;
        b.publisher = publisher ? publisher.trim() : b.publisher;
        b.publication_year = publication_year ? parseInt(publication_year, 10) : b.publication_year;
        b.quantity = newQty;
        b.available_quantity = updatedAvailQty;
        b.shelf_location = shelf_location ? shelf_location.trim().toUpperCase() : b.shelf_location;
        b.description = description !== undefined ? description.trim() : b.description;
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Book updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Delete book (Admin only)
const deleteBook = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if book has active issues
    let activeIssues = [];
    if (db.isMySqlConnected()) {
      activeIssues = await db.query(
        "SELECT issue_id FROM book_issues WHERE book_id = ? AND status IN ('ISSUED', 'OVERDUE')",
        [id]
      );
    } else {
      const store = db.getMemoryStore();
      activeIssues = store.book_issues.filter(
        (i) => i.book_id === Number(id) && (i.status === 'ISSUED' || i.status === 'OVERDUE')
      );
    }

    if (activeIssues && activeIssues.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete book because ${activeIssues.length} copies are currently issued to members. Please return all copies first.`,
      });
    }

    await db.query('DELETE FROM books WHERE book_id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: 'Book removed from library catalog successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Get all categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await db.query('SELECT * FROM categories ORDER BY category_name ASC');
    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getCategories,
};
