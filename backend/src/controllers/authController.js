const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_library_jwt_key_2026_secure_token!@#';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT Helper
const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// Admin Login
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email address and password.',
      });
    }

    const rows = await db.query('SELECT * FROM admins WHERE email = ?', [email.trim()]);

    if (!rows || rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials. No admin found with this email.',
      });
    }

    const admin = rows[0];
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password. Please check your credentials and try again.',
      });
    }

    const token = generateToken({
      id: admin.admin_id,
      name: admin.name,
      email: admin.email,
      role: 'admin',
    });

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${admin.name}!`,
      token,
      user: {
        id: admin.admin_id,
        name: admin.name,
        email: admin.email,
        role: 'admin',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Member Login
const memberLogin = async (req, res, next) => {
  try {
    const { identifier, email, password } = req.body;
    const loginId = (identifier || email || '').trim();

    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your Email / Member ID and password.',
      });
    }

    // Lookup by email or member_code
    let members = [];
    if (db.isMySqlConnected()) {
      members = await db.query(
        'SELECT * FROM members WHERE email = ? OR member_code = ?',
        [loginId, loginId]
      );
    } else {
      const store = db.getMemoryStore();
      const lower = loginId.toLowerCase();
      const found = store.members.find(
        (m) => m.email.toLowerCase() === lower || m.member_code.toLowerCase() === lower
      );
      members = found ? [found] : [];
    }

    if (!members || members.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'No member account found with this email or Member ID.',
      });
    }

    const member = members[0];

    // Check if member is active
    if (member.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        message: 'Your member account is currently inactive or suspended. Please contact library administration.',
      });
    }

    const isMatch = await bcrypt.compare(password, member.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password. Please check your credentials.',
      });
    }

    const token = generateToken({
      id: member.member_id,
      member_code: member.member_code,
      name: member.name,
      email: member.email,
      role: 'member',
    });

    return res.status(200).json({
      success: true,
      message: `Welcome back, ${member.name}!`,
      token,
      user: {
        id: member.member_id,
        member_code: member.member_code,
        name: member.name,
        email: member.email,
        phone: member.phone,
        address: member.address,
        role: 'member',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Member Self-Registration
const registerMember = async (req, res, next) => {
  try {
    const { name, email, phone, address, date_of_birth, password, confirmPassword } = req.body;

    // Validation
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email address, phone number, and password are required.',
      });
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address format (e.g., user@example.com).',
      });
    }

    // Phone validation
    if (phone.trim().length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid phone number (at least 8 digits).',
      });
    }

    // Password strength & confirmation
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match. Please re-type your password.',
      });
    }

    // Check duplicate email
    const existing = await db.query('SELECT member_id FROM members WHERE email = ?', [email.trim()]);
    if (existing && existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address is already registered. Please login instead.',
      });
    }

    // Auto-generate Member Code
    const year = new Date().getFullYear();
    const countResult = await db.query('SELECT COUNT(*) as total FROM members');
    const totalCount = countResult && countResult[0] ? countResult[0].total || countResult[0]['COUNT(*)'] || 22 : 22;
    const memberCode = `LIB-${year}-${String(Number(totalCount) + 1).padStart(3, '0')}`;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const regDate = new Date().toISOString().slice(0, 10);

    const result = await db.query(
      `INSERT INTO members (member_code, name, email, phone, address, date_of_birth, registration_date, status, password)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)`,
      [
        memberCode,
        name.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        address ? address.trim() : '',
        date_of_birth || null,
        regDate,
        hashedPassword,
      ]
    );

    const newMemberId = result.insertId;

    const token = generateToken({
      id: newMemberId,
      member_code: memberCode,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'member',
    });

    return res.status(201).json({
      success: true,
      message: `Registration successful! Your Member Code is ${memberCode}.`,
      token,
      user: {
        id: newMemberId,
        member_code: memberCode,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        address: address ? address.trim() : '',
        role: 'member',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile (Admin or Member)
const getCurrentUser = async (req, res, next) => {
  try {
    const { id, role } = req.user;

    if (role === 'admin') {
      const rows = await db.query('SELECT admin_id, name, email, created_at FROM admins WHERE admin_id = ?', [id]);
      if (!rows || rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Admin user not found.' });
      }
      return res.status(200).json({
        success: true,
        user: { ...rows[0], id: rows[0].admin_id, role: 'admin' },
      });
    }

    if (role === 'member') {
      const rows = await db.query(
        'SELECT member_id, member_code, name, email, phone, address, date_of_birth, registration_date, status, created_at FROM members WHERE member_id = ?',
        [id]
      );
      if (!rows || rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Member profile not found.' });
      }
      return res.status(200).json({
        success: true,
        user: { ...rows[0], id: rows[0].member_id, role: 'member' },
      });
    }

    return res.status(400).json({ success: false, message: 'Invalid user role.' });
  } catch (error) {
    next(error);
  }
};

// Update Profile
const updateProfile = async (req, res, next) => {
  try {
    const { id, role } = req.user;
    const { name, phone, address, date_of_birth } = req.body;

    if (role === 'admin') {
      if (!name) return res.status(400).json({ success: false, message: 'Name is required.' });
      await db.query('UPDATE admins SET name = ? WHERE admin_id = ?', [name.trim(), id]);
      return res.status(200).json({ success: true, message: 'Admin profile updated successfully.' });
    }

    if (role === 'member') {
      await db.query(
        'UPDATE members SET name = ?, phone = ?, address = ?, date_of_birth = ? WHERE member_id = ?',
        [name ? name.trim() : '', phone ? phone.trim() : '', address ? address.trim() : '', date_of_birth || null, id]
      );
      return res.status(200).json({ success: true, message: 'Member profile updated successfully.' });
    }
  } catch (error) {
    next(error);
  }
};

// Change Password
const changePassword = async (req, res, next) => {
  try {
    const { id, role } = req.user;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide both current and new password.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
    }

    const table = role === 'admin' ? 'admins' : 'members';
    const idColumn = role === 'admin' ? 'admin_id' : 'member_id';

    const rows = await db.query(`SELECT password FROM ${table} WHERE ${idColumn} = ?`, [id]);
    if (!rows || rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Incorrect current password.' });
    }

    const newHashed = await bcrypt.hash(newPassword, 10);
    await db.query(`UPDATE ${table} SET password = ? WHERE ${idColumn} = ?`, [newHashed, id]);

    return res.status(200).json({ success: true, message: 'Password updated successfully!' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  adminLogin,
  memberLogin,
  registerMember,
  getCurrentUser,
  updateProfile,
  changePassword,
};
