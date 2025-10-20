const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes (disabled for development)
// router.use(protect);

// @route   POST /api/transactions/send
// @desc    Send money to another account
// @access  Private
router.post('/send', [
  body('to').notEmpty().withMessage('Recipient is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('description').optional().isLength({ max: 255 })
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

    const { to, amount, description, accountId } = req.body;

    // Find user's account (for now, using first account or specified one)
    const accountQuery = { userId: req.user._id, isActive: true };
    if (accountId) {
      accountQuery._id = accountId;
    }

    const account = await Account.findOne(accountQuery);

    if (!account) {
      return res.status(404).json({
        error: 'No active account found'
      });
    }

    // Check if user has sufficient balance (mock validation for now)
    if (account.balanceCached < amount) {
      return res.status(400).json({
        error: 'Insufficient balance'
      });
    }

    // Create transaction record
    const transaction = new Transaction({
      userId: req.user._id,
      fromAccountId: account._id,
      to,
      amount,
      type: 'debit',
      category: 'transfer',
      description: description || `Transfer to ${to}`,
      status: 'pending',
      metadata: {
        location: req.body.location,
        deviceInfo: req.get('User-Agent')
      }
    });

    await transaction.save();

    // Mock UPI processing (in real implementation, this would call UPI API)
    setTimeout(async () => {
      try {
        // Simulate success/failure
        const success = Math.random() > 0.1; // 90% success rate

        if (success) {
          await transaction.markCompleted();
          // Update account balance (mock)
          account.balanceCached -= amount;
          await account.save();
        } else {
          await transaction.markFailed('Payment declined by bank');
        }
      } catch (error) {
        console.error('Transaction processing error:', error);
      }
    }, 2000);

    res.status(201).json({
      success: true,
      message: 'Payment initiated successfully',
      transaction: {
        id: transaction._id,
        amount: transaction.amount,
        to: transaction.to,
        status: transaction.status,
        referenceId: transaction.referenceId
      }
    });

  } catch (error) {
    console.error('Send money error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// @route   POST /api/transactions/receive
// @desc    Generate receive money request/QR
// @access  Private
router.post('/receive', [
  body('amount').optional().isFloat({ min: 0.01 }),
  body('description').optional().isLength({ max: 255 })
], async (req, res) => {
  try {
    const { amount, description } = req.body;

    // Find user's account
    const account = await Account.findOne({ userId: req.user._id, isActive: true });

    if (!account) {
      return res.status(404).json({
        error: 'No active account found'
      });
    }

    // Generate UPI ID (using email for now)
    const upiId = `${req.user.email.split('@')[0]}@finable`;

    res.json({
      success: true,
      receiveRequest: {
        upiId,
        accountName: req.user.name,
        amount: amount || null,
        description: description || null,
        qrData: `upi://pay?pa=${upiId}&pn=${req.user.name}&am=${amount || ''}&cu=INR&tn=${description || ''}`
      }
    });

  } catch (error) {
    console.error('Receive money error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// @route   GET /api/transactions
// @desc    Get user transactions
// @access  Private
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      status,
      category,
      startDate,
      endDate
    } = req.query;

    // Build filter object
    const filter = { userId: req.user._id };

    if (type) filter.type = type;
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('fromAccountId', 'provider accountType');

    const total = await Transaction.countDocuments(filter);

    res.json({
      success: true,
      transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalTransactions: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// @route   GET /api/transactions/:id
// @desc    Get single transaction
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).populate('fromAccountId', 'provider accountType');

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      transaction
    });

  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// @route   GET /api/transactions/:id/status
// @desc    Get transaction status
// @access  Private
router.get('/:id/status', async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id
    }).select('status createdAt completedAt');

    if (!transaction) {
      return res.status(404).json({
        error: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      status: transaction.status,
      createdAt: transaction.createdAt,
      completedAt: transaction.completedAt
    });

  } catch (error) {
    console.error('Get transaction status error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

module.exports = router;
