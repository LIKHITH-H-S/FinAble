const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to protect routes
const protect = async (req, res, next) => {
  try {
    let token;

    // Check if token exists in header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        error: 'Access denied. No token provided.'
      });
    }

    try {
      // Verify token (use same default as routes/auth.js)
      const JWT_SECRET = process.env.JWT_SECRET || 'finable-dev-secret-change-me';
      const decoded = jwt.verify(token, JWT_SECRET);

      // Get user from token
      const user = await User.findById(decoded.userId).select('-password');

      if (!user) {
        return res.status(401).json({
          error: 'Token is not valid. User not found.'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          error: 'User account is deactivated'
        });
      }

      req.user = user;
      next();

    } catch (error) {
      return res.status(401).json({
        error: 'Token is not valid'
      });
    }

  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      error: 'Internal server error in authentication'
    });
  }
};

module.exports = protect;
