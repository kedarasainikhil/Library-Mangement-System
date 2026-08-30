const db = require('../config/db');

// Helper to check live overdue status
const enrichIssue = (issue, finePerDay = 5) => {
  if (issue.status === 'RETURNED') {
    return {
      ...issue,
      isOverdue: false,
      overdueDays: 0,
    };
  }

  const dueDate = new Date(issue.due_date);
  const now = new Date();
  dueDate.setHours(23, 59, 59, 999);

  if (now > dueDate) {
    const diffTime = Math.abs(now - dueDate);
    const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const fineAmount = overdueDays * finePerDay;
    return {
      ...issue,
      status: 'OVERDUE',
      isOverdue: true,
      overdueDays,
      currentFine: fineAmount,
    };
  }

  return {
    ...issue,
    isOverdue: false,
    overdueDays: 0,
    currentFine: 0,
  };
};

// Issue a book to a member
const issueBook = async (req, res, next) => {
  try {
    const { book_id, member_id, issue_date, due_date, notes } = req.body;

    if (!book_id || !member_id) {
      return res.status(400).json({
        success: false,
        message: 'Both Book and Member selection are required.',
      });
    }

    // 1. Verify Member exists and is active
    let memberRows = await db.query('SELECT member_id, name, member_code, status FROM members WHERE member_id = ?', [
      member_id,
    ]);
    if (!memberRows || memberRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Selected member does not exist.' });
    }
    const member = memberRows[0];
    if (member.status !== 'ACTIVE') {
      return res.status(400).json({
        success: false,
        message: `Member ${member.name} (${member.member_code}) is INACTIVE and cannot borrow books.`,
      });
    }

    // 2. Verify Book exists and has available copies
    let bookRows = await db.query(
      'SELECT book_id, title, isbn, available_quantity, quantity FROM books WHERE book_id = ?',
      [book_id]
    );
    if (!bookRows || bookRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Selected book does not exist.' });
    }
    const book = bookRows[0];
    if (book.available_quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: `All ${book.quantity} copies of "${book.title}" are currently issued. No available copies remaining.`,
      });
    }

    // 3. Check if member already has an active issue of this same book
    let duplicateCheck = [];
    if (db.isMySqlConnected()) {
      duplicateCheck = await db.query(
        "SELECT issue_id FROM book_issues WHERE member_id = ? AND book_id = ? AND status IN ('ISSUED', 'OVERDUE')",
        [member_id, book_id]
      );
    } else {
      const store = db.getMemoryStore();
      duplicateCheck = store.book_issues.filter(
        (i) =>
          i.member_id === Number(member_id) &&
          i.book_id === Number(book_id) &&
          (i.status === 'ISSUED' || i.status === 'OVERDUE')
      );
    }

    if (duplicateCheck && duplicateCheck.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Member ${member.name} already currently has an active issued copy of "${book.title}".`,
      });
    }

    // Default dates
    const today = new Date().toISOString().slice(0, 10);
    const iDate = issue_date || today;

    let dDate = due_date;
    if (!dDate) {
      const d = new Date(iDate);
      d.setDate(d.getDate() + 14); // 14 days default period
      dDate = d.toISOString().slice(0, 10);
    }

    // 4. Perform Transaction: Insert Issue Record + Decrement Available Quantity
    const issueResult = await db.query(
      `INSERT INTO book_issues (book_id, member_id, issue_date, due_date, status, fine_amount, fine_status, notes)
       VALUES (?, ?, ?, ?, 'ISSUED', 0.00, 'NO_FINE', ?)`,
      [book_id, member_id, iDate, dDate, notes || null]
    );

    // Decrement available copies
    await db.query('UPDATE books SET available_quantity = available_quantity - 1 WHERE book_id = ?', [book_id]);

    return res.status(201).json({
      success: true,
      message: `"${book.title}" successfully issued to ${member.name} (Due: ${dDate})!`,
      issue_id: issueResult.insertId,
      issue: {
        issue_id: issueResult.insertId,
        book_id,
        book_title: book.title,
        member_id,
        member_name: member.name,
        member_code: member.member_code,
        issue_date: iDate,
        due_date: dDate,
        status: 'ISSUED',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get all issue transactions with search & filtering
const getAllIssues = async (req, res, next) => {
  try {
    const { search, status, dateFrom, dateTo, page = 1, limit = 50 } = req.query;

    let issues = [];
    if (db.isMySqlConnected()) {
      let sql = `
        SELECT bi.*, 
               b.title as book_title, b.isbn, b.category, b.shelf_location,
               m.name as member_name, m.member_code, m.email as member_email, m.phone as member_phone
        FROM book_issues bi
        JOIN books b ON bi.book_id = b.book_id
        JOIN members m ON bi.member_id = m.member_id
        WHERE 1=1
      `;
      const params = [];

      if (search && search.trim()) {
        const q = `%${search.trim()}%`;
        sql += ` AND (b.title LIKE ? OR b.isbn LIKE ? OR m.name LIKE ? OR m.member_code LIKE ? OR m.email LIKE ?)`;
        params.push(q, q, q, q, q);
      }

      if (status && status !== 'ALL' && status !== '') {
        sql += ` AND bi.status = ?`;
        params.push(status);
      }

      if (dateFrom) {
        sql += ` AND bi.issue_date >= ?`;
        params.push(dateFrom);
      }

      if (dateTo) {
        sql += ` AND bi.issue_date <= ?`;
        params.push(dateTo);
      }

      sql += ` ORDER BY bi.issue_id DESC`;
      issues = await db.query(sql, params);
    } else {
      const store = db.getMemoryStore();
      issues = store.book_issues.map((i) => {
        const b = store.books.find((book) => book.book_id === i.book_id) || {};
        const m = store.members.find((mem) => mem.member_id === i.member_id) || {};
        return {
          ...i,
          book_title: b.title || 'Unknown',
          isbn: b.isbn || '',
          category: b.category || '',
          shelf_location: b.shelf_location || '',
          member_name: m.name || 'Unknown',
          member_code: m.member_code || '',
          member_email: m.email || '',
          member_phone: m.phone || '',
        };
      });

      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        issues = issues.filter(
          (i) =>
            i.book_title.toLowerCase().includes(q) ||
            i.isbn.toLowerCase().includes(q) ||
            i.member_name.toLowerCase().includes(q) ||
            i.member_code.toLowerCase().includes(q) ||
            i.member_email.toLowerCase().includes(q)
        );
      }

      if (status && status !== 'ALL' && status !== '') {
        issues = issues.filter((i) => i.status === status);
      }

      if (dateFrom) issues = issues.filter((i) => i.issue_date >= dateFrom);
      if (dateTo) issues = issues.filter((i) => i.issue_date <= dateTo);

      issues.sort((a, b) => b.issue_id - a.issue_id);
    }

    const enriched = issues.map((i) => enrichIssue(i));

    const total = enriched.length;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = enriched.slice(startIndex, startIndex + limitNum);

    return res.status(200).json({
      success: true,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      issues: paginated,
    });
  } catch (error) {
    next(error);
  }
};

// Get only active/overdue issues (for the Return screen)
const getActiveIssues = async (req, res, next) => {
  try {
    const { search } = req.query;

    let issues = [];
    if (db.isMySqlConnected()) {
      let sql = `
        SELECT bi.*, 
               b.title as book_title, b.isbn, b.shelf_location,
               m.name as member_name, m.member_code, m.email as member_email, m.phone as member_phone
        FROM book_issues bi
        JOIN books b ON bi.book_id = b.book_id
        JOIN members m ON bi.member_id = m.member_id
        WHERE bi.status IN ('ISSUED', 'OVERDUE')
      `;
      const params = [];

      if (search && search.trim()) {
        const q = `%${search.trim()}%`;
        sql += ` AND (b.title LIKE ? OR b.isbn LIKE ? OR m.name LIKE ? OR m.member_code LIKE ?)`;
        params.push(q, q, q, q);
      }

      sql += ` ORDER BY bi.due_date ASC`;
      issues = await db.query(sql, params);
    } else {
      const store = db.getMemoryStore();
      issues = store.book_issues
        .filter((i) => i.status === 'ISSUED' || i.status === 'OVERDUE')
        .map((i) => {
          const b = store.books.find((book) => book.book_id === i.book_id) || {};
          const m = store.members.find((mem) => mem.member_id === i.member_id) || {};
          return {
            ...i,
            book_title: b.title || 'Unknown',
            isbn: b.isbn || '',
            shelf_location: b.shelf_location || '',
            member_name: m.name || 'Unknown',
            member_code: m.member_code || '',
            member_email: m.email || '',
            member_phone: m.phone || '',
          };
        });

      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        issues = issues.filter(
          (i) =>
            i.book_title.toLowerCase().includes(q) ||
            i.isbn.toLowerCase().includes(q) ||
            i.member_name.toLowerCase().includes(q) ||
            i.member_code.toLowerCase().includes(q)
        );
      }

      issues.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    }

    const enriched = issues.map((i) => enrichIssue(i));

    return res.status(200).json({
      success: true,
      total: enriched.length,
      activeIssues: enriched,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  issueBook,
  getAllIssues,
  getActiveIssues,
};
