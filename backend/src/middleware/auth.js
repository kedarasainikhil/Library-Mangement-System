const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_library_jwt_key_2026_secure_token!@#';

// Authenticate token middleware
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session has expired. Please log in again.',
        expired: true,
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid or malformed token. Authentication failed.',
    });
  }
};

// Require Admin Role
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. This action requires Administrator privileges.',
    });
  }
  next();
};

// Require Member Role
const isMember = (req, res, next) => {
  if (!req.user || req.user.role !== 'member') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. This action is restricted to Library Members.',
    });
  }
  next();
};

module.exports = {
  verifyToken,
  isAdmin,
  isMember,
};
