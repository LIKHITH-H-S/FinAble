const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const protect = require('../middleware/auth');

const router = express.Router();

// Generate JWT token (use a safe default in dev to avoid 500s if env is missing)
  
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @route   POST /api/auth/signup
// @desc    Register user
// @access  Public
router.post('/signup', [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('mobile').matches(/^\d{10}$/).withMessage('Please enter a valid 10-digit mobile number'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('accessibilityMode').optional().isIn(['visual', 'hearing', 'motor', 'cognitive', 'mobility', 'custom'])
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { name, mobile, email, password, accessibilityMode, preferences } = req.body;

    // For development without database, create a mock response
    // TODO: Replace with actual database operations when MongoDB is available
    const mockUserId = Date.now().toString();
    const token = generateToken(mockUserId);

    const userResponse = {
      _id: mockUserId,
      name,
      mobile,
      email: email.toLowerCase(),
      accessibilityMode: accessibilityMode || 'visual',
      preferences: preferences || {},
      createdAt: new Date(),
      updatedAt: new Date()
    };

    res.status(201).json({
      success: true,
      message: 'User registered successfully (Development Mode)',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      error: 'Internal server error during registration'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { email, password } = req.body;

    // For development without database, create a mock login response
    // TODO: Replace with actual database operations when MongoDB is available
    const mockUserId = Date.now().toString();
    const token = generateToken(mockUserId);

    const userResponse = {
      _id: mockUserId,
      name: email.split('@')[0],
      mobile: '9876543210',
      email: email.toLowerCase(),
      accessibilityMode: 'visual',
      preferences: {},
      lastLogin: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    res.json({
      success: true,
      message: 'Login successful (Development Mode)',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Internal server error during login'
    });
  }
});

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      user
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  body('name').optional().trim().isLength({ min: 2, max: 50 }),
  body('accessibilityMode').optional().isIn(['visual', 'hearing', 'motor', 'cognitive', 'mobility']),
  body('preferences.language').optional().isIn(['en', 'hi', 'other']),
  body('preferences.ttsSpeed').optional().isIn(['slow', 'medium', 'fast']),
  body('preferences.fontSize').optional().isIn(['small', 'medium', 'large'])
], protect, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Update fields
    const { name, accessibilityMode, preferences } = req.body;

    if (name) user.name = name;
    if (accessibilityMode) user.accessibilityMode = accessibilityMode;
    if (preferences) {
      user.preferences = { ...user.preferences, ...preferences };
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

module.exports = router;
