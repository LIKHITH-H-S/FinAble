const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const TrustedContact = require('../models/TrustedContact');
const protect = require('../middleware/auth');

const router = express.Router();

// Dev-mode auth and storage setup
const isProdWithDB = !!process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-for-development-only';

// In-memory trusted contacts storage for development mode (no DB)
// Map<userId, Array<contact>>
let devTrustedContacts = new Map();

// Apply appropriate auth middleware to all routes
if (isProdWithDB) {
  router.use(protect);
} else {
  // Lightweight token verification to populate req.user in dev mode
  router.use((req, res, next) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
      if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
      }
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = { _id: decoded.userId };
      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Token is not valid' });
    }
  });
}

// @route   GET /api/trusted-contacts
// @desc    Get user's trusted contacts
// @access  Private
router.get('/', async (req, res) => {
  try {
    if (isProdWithDB) {
      const contacts = await TrustedContact.find({
        userId: req.user._id,
        isActive: true
      });
      return res.json({ success: true, contacts });
    }

    // Development mode: return from in-memory store
    const list = devTrustedContacts.get(req.user._id) || [];
    const active = list.filter(c => c.isActive);
    return res.json({ success: true, contacts: active });
  } catch (error) {
    console.error('Get trusted contacts error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// @route   POST /api/trusted-contacts
// @desc    Add or update a trusted contact
// @access  Private
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('mobileNumber')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please enter a valid 10-digit Indian mobile number'),
  body('relationship')
    .isIn(['Parent', 'Friend', 'Caregiver', 'Son', 'Daughter', 'Husband', 'Wife', 'Sibling', 'Other'])
    .withMessage('Please select a valid relationship')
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

    const { name, mobileNumber, relationship } = req.body;
    if (isProdWithDB) {
      // Start a session for transaction
      const session = await TrustedContact.startSession();
      session.startTransaction();

      try {
        // Deactivate any existing active trusted contact
        await TrustedContact.updateMany(
          { userId: req.user._id, isActive: true },
          { $set: { isActive: false } },
          { session }
        );

        // Create new trusted contact
        const newContact = new TrustedContact({
          userId: req.user._id,
          name,
          mobileNumber,
          relationship,
          isActive: true
        });

        await newContact.save({ session });
        await session.commitTransaction();
        session.endSession();

        return res.status(201).json({
          success: true,
          message: 'Trusted contact added successfully',
          contact: newContact
        });
      } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
      }
    }

    // Development mode: in-memory upsert
    const list = devTrustedContacts.get(req.user._id) || [];
    // Deactivate existing active
    list.forEach(c => { c.isActive = false; });
    const newContact = {
      _id: Date.now().toString(),
      userId: req.user._id,
      name,
      mobileNumber,
      relationship,
      isActive: true,
      createdAt: new Date()
    };
    list.unshift(newContact);
    devTrustedContacts.set(req.user._id, list);
    return res.status(201).json({ success: true, message: 'Trusted contact added successfully', contact: newContact });
  } catch (error) {
    console.error('Add trusted contact error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// @route   DELETE /api/trusted-contacts/:id
// @desc    Remove a trusted contact
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    if (isProdWithDB) {
      const contact = await TrustedContact.findOneAndUpdate(
        { _id: req.params.id, userId: req.user._id, isActive: true },
        { $set: { isActive: false } },
        { new: true }
      );

      if (!contact) {
        return res.status(404).json({ error: 'Trusted contact not found or already removed' });
      }

      return res.json({ success: true, message: 'Trusted contact removed successfully' });
    }

    // Development mode: update in-memory store
    const list = devTrustedContacts.get(req.user._id) || [];
    const idx = list.findIndex(c => c._id === req.params.id && c.isActive);
    if (idx === -1) {
      return res.status(404).json({ error: 'Trusted contact not found or already removed' });
    }
    list[idx].isActive = false;
    devTrustedContacts.set(req.user._id, list);
    return res.json({ success: true, message: 'Trusted contact removed successfully' });
  } catch (error) {
    console.error('Remove trusted contact error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
