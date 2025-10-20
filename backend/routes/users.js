const express = require('express');
const { body, validationResult } = require('express-validator');
const Account = require('../models/Account');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes (disabled for development)
// router.use(protect);

// @route   GET /api/users/accounts
// @desc    Get user accounts
// @access  Private
router.get('/accounts', async (req, res) => {
  try {
    const accounts = await Account.find({ userId: req.user._id, isActive: true });

    res.json({
      success: true,
      accounts
    });

  } catch (error) {
    console.error('Get accounts error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// @route   POST /api/users/accounts
// @desc    Link new account
// @access  Private
router.post('/accounts', [
  body('provider').isIn(['sbi', 'hdfc', 'icici', 'axis', 'pnb', 'other']).withMessage('Invalid provider'),
  body('accountIdentifier').notEmpty().withMessage('Account identifier is required'),
  body('accountType').optional().isIn(['savings', 'current', 'salary'])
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

    const { provider, accountIdentifier, accountType } = req.body;

    // Check if account already exists
    const existingAccount = await Account.findOne({
      userId: req.user._id,
      provider,
      accountIdentifier
    });

    if (existingAccount) {
      return res.status(400).json({
        error: 'Account already linked'
      });
    }

    // Create new account
    const account = new Account({
      userId: req.user._id,
      provider,
      accountIdentifier,
      accountType: accountType || 'savings'
    });

    await account.save();

    res.status(201).json({
      success: true,
      message: 'Account linked successfully',
      account
    });

  } catch (error) {
    console.error('Link account error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// @route   GET /api/users/balance
// @desc    Get user account balances
// @access  Private
router.get('/balance', async (req, res) => {
  try {
    const accounts = await Account.find({ userId: req.user._id, isActive: true });

    const totalBalance = accounts.reduce((sum, account) => sum + account.balanceCached, 0);

    res.json({
      success: true,
      totalBalance,
      accounts: accounts.map(account => ({
        id: account._id,
        provider: account.provider,
        accountType: account.accountType,
        balance: account.balanceCached,
        lastSync: account.lastSync
      }))
    });

  } catch (error) {
    console.error('Get balance error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

module.exports = router;
