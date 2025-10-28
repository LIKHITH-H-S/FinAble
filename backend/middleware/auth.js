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
      // Verify token with the same secret used for signing
      const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';
      const decoded = jwt.verify(token, JWT_SECRET);

      // Get user from token
      let user;
      if (process.env.MONGODB_URI) {
        // Production mode - use database
        user = await User.findById(decoded.userId).select('-password');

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
      } else {
        // Development mode - this shouldn't happen in normal flow since we handle auth in routes
        return res.status(401).json({
          error: 'Authentication not available in development mode without database'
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
