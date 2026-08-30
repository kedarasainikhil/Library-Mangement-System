const db = require('../config/db');
require('dotenv').config();

const FINE_RATE_PER_DAY = parseFloat(process.env.FINE_RATE_PER_DAY) || 5.0;

// Preview Fine Calculation
const calculateFinePreview = async (req, res, next) => {
  try {
    const { issue_id } = req.params;
    const { return_date } = req.query;

    let issueRows = [];
    if (db.isMySqlConnected()) {
      issueRows = await db.query(
        `SELECT bi.*, b.title as book_title, b.isbn, m.name as member_name, m.member_code
         FROM book_issues bi
         JOIN books b ON bi.book_id = b.book_id
         JOIN members m ON bi.member_id = m.member_id
         WHERE bi.issue_id = ?`,
        [issue_id]
      );
    } else {
      const store = db.getMemoryStore();
      const i = store.book_issues.find((item) => item.issue_id === Number(issue_id));
      if (i) {
        const b = store.books.find((book) => book.book_id === i.book_id) || {};
        const m = store.members.find((mem) => mem.member_id === i.member_id) || {};
        issueRows = [{
          ...i,
          book_title: b.title || 'Unknown',
          isbn: b.isbn || '',
          member_name: m.name || 'Unknown',
          member_code: m.member_code || '',
        }];
      }
    }

    if (!issueRows || issueRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Issue record not found.' });
    }

    const issue = issueRows[0];
    const retDate = return_date ? new Date(return_date) : new Date();
    retDate.setHours(0, 0, 0, 0);

    const dueDate = new Date(issue.due_date);
    dueDate.setHours(0, 0, 0, 0);

    let overdueDays = 0;
    let fineAmount = 0.0;

    if (retDate > dueDate) {
      const diffTime = Math.abs(retDate - dueDate);
      overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fineAmount = overdueDays * FINE_RATE_PER_DAY;
    }

    return res.status(200).json({
      success: true,
      issue_id: issue.issue_id,
      book_title: issue.book_title,
      member_name: issue.member_name,
      issue_date: issue.issue_date,
      due_date: issue.due_date,
      return_date: retDate.toISOString().slice(0, 10),
      isOverdue: overdueDays > 0,
      overdueDays,
      fineRatePerDay: FINE_RATE_PER_DAY,
      fineAmount,
      formattedFine: `₹${fineAmount.toFixed(2)}`,
    });
  } catch (error) {
    next(error);
  }
};

// Process Book Return (Admin)
const processReturn = async (req, res, next) => {
  try {
    const { issue_id } = req.params;
    const { return_date, fine_status = 'PAID', notes } = req.body;

    let issueRows = [];
    if (db.isMySqlConnected()) {
      issueRows = await db.query('SELECT * FROM book_issues WHERE issue_id = ?', [issue_id]);
    } else {
      const store = db.getMemoryStore();
      const found = store.book_issues.find((i) => i.issue_id === Number(issue_id));
      issueRows = found ? [found] : [];
    }

    if (!issueRows || issueRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Issue record not found.' });
    }

    const issue = issueRows[0];

    if (issue.status === 'RETURNED') {
      return res.status(400).json({
        success: false,
        message: `This book was already returned on ${issue.return_date}.`,
      });
    }

    // Determine return date
    const actualReturnDateStr = return_date || new Date().toISOString().slice(0, 10);
    const retDate = new Date(actualReturnDateStr);
    retDate.setHours(0, 0, 0, 0);

    const dueDate = new Date(issue.due_date);
    dueDate.setHours(0, 0, 0, 0);

    let overdueDays = 0;
    let fineAmount = 0.0;

    if (retDate > dueDate) {
      const diffTime = Math.abs(retDate - dueDate);
      overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fineAmount = overdueDays * FINE_RATE_PER_DAY;
    }

    const resolvedFineStatus = fineAmount > 0 ? (fine_status || 'PAID') : 'NO_FINE';
    const returnNotes = notes ? notes.trim() : (overdueDays > 0 ? `Returned ${overdueDays} days late.` : 'Returned on time.');

    // Update Issue Record + Restore Book Available Quantity
    await db.query(
      `UPDATE book_issues 
       SET return_date = ?, status = 'RETURNED', fine_amount = ?, fine_status = ?, notes = ?
       WHERE issue_id = ?`,
      [actualReturnDateStr, fineAmount, resolvedFineStatus, returnNotes, issue_id]
    );

    await db.query(
      'UPDATE books SET available_quantity = available_quantity + 1 WHERE book_id = ?',
      [issue.book_id]
    );

    // Fetch updated book title
    const bookRows = await db.query('SELECT title, available_quantity, quantity FROM books WHERE book_id = ?', [
      issue.book_id,
    ]);
    const bookTitle = bookRows && bookRows[0] ? bookRows[0].title : 'Book';

    return res.status(200).json({
      success: true,
      message: `"${bookTitle}" successfully returned! ${
        fineAmount > 0 ? `Fine: ₹${fineAmount.toFixed(2)} (${resolvedFineStatus})` : 'No fine accrued.'
      }`,
      returnReceipt: {
        issue_id: issue.issue_id,
        book_id: issue.book_id,
        book_title: bookTitle,
        return_date: actualReturnDateStr,
        overdueDays,
        fineAmount,
        fine_status: resolvedFineStatus,
        status: 'RETURNED',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update fine payment status (e.g. mark fine as paid)
const updateFinePaymentStatus = async (req, res, next) => {
  try {
    const { issue_id } = req.params;
    const { fine_status } = req.body;

    if (!['PAID', 'UNPAID', 'WAIVED', 'NO_FINE'].includes(fine_status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid fine status. Must be PAID, UNPAID, or WAIVED.',
      });
    }

    await db.query('UPDATE book_issues SET fine_status = ? WHERE issue_id = ?', [fine_status, issue_id]);

    return res.status(200).json({
      success: true,
      message: `Fine status updated to ${fine_status}.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  calculateFinePreview,
  processReturn,
  updateFinePaymentStatus,
};
