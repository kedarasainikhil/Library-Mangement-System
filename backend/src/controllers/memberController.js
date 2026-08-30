const bcrypt = require('bcryptjs');
const db = require('../config/db');

// Helper to calculate overdue fine
const calculateFineForIssue = (issue, finePerDay = 5) => {
  if (issue.status === 'RETURNED') {
    return {
      isOverdue: false,
      overdueDays: 0,
      fineAmount: parseFloat(issue.fine_amount) || 0,
      fineStatus: issue.fine_status || 'NO_FINE',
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
      isOverdue: true,
      overdueDays,
      fineAmount,
      fineStatus: 'UNPAID',
    };
  }

  return {
    isOverdue: false,
    overdueDays: 0,
    fineAmount: 0,
    fineStatus: 'NO_FINE',
  };
};

// Get all members (Admin only)
const getAllMembers = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 50 } = req.query;

    let members = [];
    if (db.isMySqlConnected()) {
      let sql = `
        SELECT m.member_id, m.member_code, m.name, m.email, m.phone, 
               m.address, m.date_of_birth, m.registration_date, m.status, m.created_at,
               COUNT(CASE WHEN bi.status IN ('ISSUED', 'OVERDUE') THEN 1 END) as active_issues_count,
               COALESCE(SUM(CASE WHEN bi.fine_status = 'UNPAID' THEN bi.fine_amount ELSE 0 END), 0) as unpaid_fines
        FROM members m
        LEFT JOIN book_issues bi ON m.member_id = bi.member_id
        WHERE 1=1
      `;
      const params = [];

      if (search && search.trim()) {
        const q = `%${search.trim()}%`;
        sql += ` AND (m.name LIKE ? OR m.email LIKE ? OR m.member_code LIKE ? OR m.phone LIKE ?)`;
        params.push(q, q, q, q);
      }

      if (status && (status === 'ACTIVE' || status === 'INACTIVE')) {
        sql += ` AND m.status = ?`;
        params.push(status);
      }

      sql += ` GROUP BY m.member_id ORDER BY m.member_id DESC`;
      members = await db.query(sql, params);
    } else {
      const store = db.getMemoryStore();
      members = store.members.map((m) => {
        const issues = store.book_issues.filter((i) => i.member_id === m.member_id);
        const activeCount = issues.filter((i) => i.status === 'ISSUED' || i.status === 'OVERDUE').length;
        const unpaidFines = issues
          .filter((i) => i.fine_status === 'UNPAID')
          .reduce((sum, i) => sum + (parseFloat(i.fine_amount) || 0), 0);

        return {
          member_id: m.member_id,
          member_code: m.member_code,
          name: m.name,
          email: m.email,
          phone: m.phone,
          address: m.address,
          date_of_birth: m.date_of_birth,
          registration_date: m.registration_date,
          status: m.status,
          created_at: m.created_at,
          active_issues_count: activeCount,
          unpaid_fines: unpaidFines,
        };
      });

      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        members = members.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.email.toLowerCase().includes(q) ||
            m.member_code.toLowerCase().includes(q) ||
            m.phone.includes(q)
        );
      }

      if (status && (status === 'ACTIVE' || status === 'INACTIVE')) {
        members = members.filter((m) => m.status === status);
      }

      members.sort((a, b) => b.member_id - a.member_id);
    }

    const total = members.length;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = members.slice(startIndex, startIndex + limitNum);

    return res.status(200).json({
      success: true,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      members: paginated,
    });
  } catch (error) {
    next(error);
  }
};

// Get member details with full borrowing history
const getMemberById = async (req, res, next) => {
  try {
    const { id } = req.params;

    let member = null;
    let issues = [];

    if (db.isMySqlConnected()) {
      const rows = await db.query(
        `SELECT member_id, member_code, name, email, phone, address, date_of_birth, registration_date, status, created_at
         FROM members WHERE member_id = ?`,
        [id]
      );
      if (!rows || rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }
      member = rows[0];

      issues = await db.query(
        `SELECT bi.*, b.title as book_title, b.isbn, b.category, b.shelf_location
         FROM book_issues bi
         JOIN books b ON bi.book_id = b.book_id
         WHERE bi.member_id = ?
         ORDER BY bi.issue_date DESC`,
        [id]
      );
    } else {
      const store = db.getMemoryStore();
      const m = store.members.find((item) => item.member_id === Number(id));
      if (!m) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }
      member = {
        member_id: m.member_id,
        member_code: m.member_code,
        name: m.name,
        email: m.email,
        phone: m.phone,
        address: m.address,
        date_of_birth: m.date_of_birth,
        registration_date: m.registration_date,
        status: m.status,
        created_at: m.created_at,
      };

      issues = store.book_issues
        .filter((i) => i.member_id === Number(id))
        .map((i) => {
          const b = store.books.find((book) => book.book_id === i.book_id) || {};
          return {
            ...i,
            book_title: b.title || 'Unknown',
            isbn: b.isbn || '',
            category: b.category || '',
            shelf_location: b.shelf_location || '',
          };
        })
        .sort((a, b) => new Date(b.issue_date) - new Date(a.issue_date));
    }

    // Attach dynamic fine computations
    const enrichedIssues = issues.map((i) => {
      const fineCalc = calculateFineForIssue(i);
      return {
        ...i,
        dynamicFine: fineCalc.fineAmount,
        isCurrentlyOverdue: fineCalc.isOverdue,
        overdueDays: fineCalc.overdueDays,
      };
    });

    const activeLoans = enrichedIssues.filter((i) => i.status === 'ISSUED' || i.status === 'OVERDUE');
    const returnedLoans = enrichedIssues.filter((i) => i.status === 'RETURNED');
    const totalFines = enrichedIssues.reduce((sum, i) => sum + (parseFloat(i.fine_amount) || 0), 0);
    const unpaidFines = enrichedIssues
      .filter((i) => i.fine_status === 'UNPAID')
      .reduce((sum, i) => sum + (parseFloat(i.fine_amount) || 0), 0);

    return res.status(200).json({
      success: true,
      member,
      stats: {
        totalBorrowed: enrichedIssues.length,
        activeLoansCount: activeLoans.length,
        returnedCount: returnedLoans.length,
        totalFines,
        unpaidFines,
      },
      activeLoans,
      returnedLoans,
      allIssues: enrichedIssues,
    });
  } catch (error) {
    next(error);
  }
};

// Create member (Admin only)
const createMember = async (req, res, next) => {
  try {
    const { name, email, phone, address, date_of_birth, password = 'Member@123', status = 'ACTIVE' } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and phone number are required.',
      });
    }

    // Check duplicate email
    const existing = await db.query('SELECT member_id FROM members WHERE email = ?', [email.trim()]);
    if (existing && existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'A member with this email address is already registered.',
      });
    }

    // Generate Member Code
    const year = new Date().getFullYear();
    const countResult = await db.query('SELECT COUNT(*) as total FROM members');
    const count = countResult && countResult[0] ? countResult[0].total || countResult[0]['COUNT(*)'] || 22 : 22;
    const memberCode = `LIB-${year}-${String(Number(count) + 1).padStart(3, '0')}`;

    const hashedPassword = await bcrypt.hash(password, 10);
    const regDate = new Date().toISOString().slice(0, 10);

    const result = await db.query(
      `INSERT INTO members (member_code, name, email, phone, address, date_of_birth, registration_date, status, password)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        memberCode,
        name.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        address ? address.trim() : '',
        date_of_birth || null,
        regDate,
        status,
        hashedPassword,
      ]
    );

    return res.status(201).json({
      success: true,
      message: `Member ${name.trim()} (${memberCode}) registered successfully!`,
      member_id: result.insertId,
      member_code: memberCode,
    });
  } catch (error) {
    next(error);
  }
};

// Update member (Admin only)
const updateMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, phone, address, date_of_birth, status } = req.body;

    const existing = await db.query('SELECT member_id FROM members WHERE member_id = ?', [id]);
    if (!existing || existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    await db.query(
      `UPDATE members SET name = ?, phone = ?, address = ?, date_of_birth = ?, status = ? WHERE member_id = ?`,
      [
        name ? name.trim() : '',
        phone ? phone.trim() : '',
        address ? address.trim() : '',
        date_of_birth || null,
        status || 'ACTIVE',
        id,
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Member details updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Toggle member status (Active / Inactive)
const toggleMemberStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const rows = await db.query('SELECT status FROM members WHERE member_id = ?', [id]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Member not found.' });
    }

    const currentStatus = rows[0].status;
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    await db.query('UPDATE members SET status = ? WHERE member_id = ?', [newStatus, id]);

    return res.status(200).json({
      success: true,
      message: `Member account has been marked as ${newStatus}.`,
      status: newStatus,
    });
  } catch (error) {
    next(error);
  }
};

// Delete member
const deleteMember = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check active loans
    let activeIssues = [];
    if (db.isMySqlConnected()) {
      activeIssues = await db.query(
        "SELECT issue_id FROM book_issues WHERE member_id = ? AND status IN ('ISSUED', 'OVERDUE')",
        [id]
      );
    } else {
      const store = db.getMemoryStore();
      activeIssues = store.book_issues.filter(
        (i) => i.member_id === Number(id) && (i.status === 'ISSUED' || i.status === 'OVERDUE')
      );
    }

    if (activeIssues && activeIssues.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete member. Member currently has ${activeIssues.length} active unreturned book(s).`,
      });
    }

    await db.query('DELETE FROM members WHERE member_id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: 'Member removed from system successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Logged-in Member: My Issued Books
const getMyIssuedBooks = async (req, res, next) => {
  try {
    const memberId = req.user.id;

    let issues = [];
    if (db.isMySqlConnected()) {
      issues = await db.query(
        `SELECT bi.*, b.title as book_title, b.author, b.isbn, b.category, b.shelf_location
         FROM book_issues bi
         JOIN books b ON bi.book_id = b.book_id
         WHERE bi.member_id = ? AND bi.status IN ('ISSUED', 'OVERDUE')
         ORDER BY bi.due_date ASC`,
        [memberId]
      );
    } else {
      const store = db.getMemoryStore();
      issues = store.book_issues
        .filter((i) => i.member_id === Number(memberId) && (i.status === 'ISSUED' || i.status === 'OVERDUE'))
        .map((i) => {
          const b = store.books.find((book) => book.book_id === i.book_id) || {};
          return {
            ...i,
            book_title: b.title || 'Unknown',
            author: b.author || '',
            isbn: b.isbn || '',
            category: b.category || '',
            shelf_location: b.shelf_location || '',
          };
        });
    }

    const processed = issues.map((i) => {
      const fineCalc = calculateFineForIssue(i);
      const dueDate = new Date(i.due_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dueDate.setHours(0, 0, 0, 0);

      const daysRemaining = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

      return {
        ...i,
        daysRemaining: daysRemaining >= 0 ? daysRemaining : 0,
        overdueDays: fineCalc.overdueDays,
        isOverdue: fineCalc.isOverdue,
        accruedFine: fineCalc.fineAmount,
      };
    });

    return res.status(200).json({
      success: true,
      issuedBooks: processed,
    });
  } catch (error) {
    next(error);
  }
};

// Logged-in Member: My History
const getMyHistory = async (req, res, next) => {
  try {
    const memberId = req.user.id;

    let issues = [];
    if (db.isMySqlConnected()) {
      issues = await db.query(
        `SELECT bi.*, b.title as book_title, b.author, b.isbn, b.category
         FROM book_issues bi
         JOIN books b ON bi.book_id = b.book_id
         WHERE bi.member_id = ?
         ORDER BY bi.issue_date DESC`,
        [memberId]
      );
    } else {
      const store = db.getMemoryStore();
      issues = store.book_issues
        .filter((i) => i.member_id === Number(memberId))
        .map((i) => {
          const b = store.books.find((book) => book.book_id === i.book_id) || {};
          return {
            ...i,
            book_title: b.title || 'Unknown',
            author: b.author || '',
            isbn: b.isbn || '',
            category: b.category || '',
          };
        })
        .sort((a, b) => new Date(b.issue_date) - new Date(a.issue_date));
    }

    return res.status(200).json({
      success: true,
      history: issues,
    });
  } catch (error) {
    next(error);
  }
};

// Logged-in Member: My Fines
const getMyFines = async (req, res, next) => {
  try {
    const memberId = req.user.id;

    let issues = [];
    if (db.isMySqlConnected()) {
      issues = await db.query(
        `SELECT bi.*, b.title as book_title, b.isbn
         FROM book_issues bi
         JOIN books b ON bi.book_id = b.book_id
         WHERE bi.member_id = ?
         ORDER BY bi.due_date DESC`,
        [memberId]
      );
    } else {
      const store = db.getMemoryStore();
      issues = store.book_issues
        .filter((i) => i.member_id === Number(memberId))
        .map((i) => {
          const b = store.books.find((book) => book.book_id === i.book_id) || {};
          return {
            ...i,
            book_title: b.title || 'Unknown',
            isbn: b.isbn || '',
          };
        });
    }

    const fineRecords = [];
    let totalFines = 0;
    let paidFines = 0;
    let unpaidFines = 0;

    issues.forEach((issue) => {
      const fineCalc = calculateFineForIssue(issue);
      const amount = issue.status === 'RETURNED' ? parseFloat(issue.fine_amount) || 0 : fineCalc.fineAmount;
      const status = issue.status === 'RETURNED' ? issue.fine_status : (fineCalc.isOverdue ? 'UNPAID' : 'NO_FINE');

      if (amount > 0) {
        fineRecords.push({
          issue_id: issue.issue_id,
          book_title: issue.book_title,
          isbn: issue.isbn,
          issue_date: issue.issue_date,
          due_date: issue.due_date,
          return_date: issue.return_date,
          overdue_days: fineCalc.overdueDays,
          fine_amount: amount,
          fine_status: status,
          is_active_loan: issue.status !== 'RETURNED',
        });

        totalFines += amount;
        if (status === 'PAID') paidFines += amount;
        if (status === 'UNPAID') unpaidFines += amount;
      }
    });

    return res.status(200).json({
      success: true,
      summary: {
        totalFines,
        paidFines,
        unpaidFines,
        fineRatePerDay: 5,
      },
      fineRecords,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllMembers,
  getMemberById,
  createMember,
  updateMember,
  toggleMemberStatus,
  deleteMember,
  getMyIssuedBooks,
  getMyHistory,
  getMyFines,
};
