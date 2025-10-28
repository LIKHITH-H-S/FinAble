const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const protect = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes
router.use(protect);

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

// @route   GET /api/transactions/recent
// @desc    Get recent transactions eligible for repeat
// @access  Private
router.get('/recent', async (req, res) => {
  try {
    const {
      limit = 5,
      type = 'repeatable' // Filter for transactions that can be repeated
    } = req.query;

    // Build filter for repeatable transactions
    const filter = {
      userId: req.user._id,
      status: 'completed'
    };

    // Only include transaction types that make sense to repeat
    const repeatableTypes = ['debit'];
    const repeatableCategories = ['transfer', 'payment', 'bill', 'recharge', 'subscription'];

    // For now, get all completed transactions and filter in the query
    const transactions = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .populate('fromAccountId', 'provider accountType');

    // Filter for transactions that are eligible for repeat
    const repeatableTransactions = transactions.filter(transaction => {
      // Include debit transactions that are payments, transfers, bills, etc.
      if (transaction.type === 'debit') {
        // Check if it's a payment type transaction
        return repeatableCategories.some(cat =>
          transaction.category?.toLowerCase().includes(cat) ||
          transaction.description?.toLowerCase().includes(cat) ||
          transaction.to?.toLowerCase().includes(cat)
        );
      }
      return false;
    });

    // If no repeatable transactions found, return the most recent transactions anyway
    const result = repeatableTransactions.length > 0 ? repeatableTransactions : transactions.slice(0, 1);

    res.json({
      success: true,
      transactions: result.map(transaction => {
        // Helper function to detect if a string is a mobile number
        const isMobileNumber = (str) => {
          // Indian mobile number pattern: starts with 6,7,8,9 and has 10 digits
          const mobilePattern = /^[6-9]\d{9}$/;
          return mobilePattern.test(str.replace(/\D/g, ''));
        };

        // Helper function to detect if it's a UPI ID
        const isUpiId = (str) => {
          // UPI ID pattern: contains @ and common UPI handles
          return str.includes('@') && (str.includes('ok') || str.includes('paytm') || str.includes('phonepe') || str.includes('gpay') || str.includes('amazon') || str.includes('upi'));
        };

        // Smart categorization based on multiple factors
        let transactionType = 'Transfer'; // default

        // Primary: Check recipient (to field)
        if (isMobileNumber(transaction.to)) {
          transactionType = 'Mobile Recharge';
        } else if (isUpiId(transaction.to)) {
          transactionType = 'UPI Payment';
        }
        // Secondary: Check category field
        else if (transaction.category === 'payment') {
          transactionType = 'Payment';
        } else if (transaction.category === 'transfer') {
          transactionType = 'Money Transfer';
        }
        // Tertiary: Check description for additional clues
        else if (transaction.description) {
          const descLower = transaction.description.toLowerCase();
          if (descLower.includes('electricity') || descLower.includes('bill') || descLower.includes('power')) {
            transactionType = 'Electricity Bill';
          } else if (descLower.includes('mobile') || descLower.includes('recharge') || descLower.includes('airtel') || descLower.includes('jio') || descLower.includes('vi') || descLower.includes('vodafone')) {
            transactionType = 'Mobile Recharge';
          } else if (descLower.includes('ticket') || descLower.includes('train') || descLower.includes('railway') || descLower.includes('irctc')) {
            transactionType = 'Railway Ticket';
          } else if (descLower.includes('flight') || descLower.includes('airplane') || descLower.includes('airline')) {
            transactionType = 'Flight Ticket';
          }
        }

        return {
          id: transaction._id,
          type: transactionType,
          amount: transaction.amount,
          recipient: transaction.to,
          toName: transaction.toName,
          date: transaction.createdAt.toLocaleDateString(),
          time: transaction.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: transaction.status,
          description: transaction.description,
          category: transaction.category
        };
      }),
      totalCount: result.length
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

// @route   POST /api/transactions/repeat/:id
// @desc    Repeat a specific transaction
// @access  Private
router.post('/repeat/:id', async (req, res) => {
  try {
    // Get the original transaction
    const originalTransaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
      status: 'completed'
    });

    if (!originalTransaction) {
      return res.status(404).json({
        error: 'Original transaction not found'
      });
    }

    // Find user's account
    const account = await Account.findOne({ userId: req.user._id, isActive: true });

    if (!account) {
      return res.status(404).json({
        error: 'No active account found'
      });
    }

    // Check if user has sufficient balance (mock validation for now)
    if (account.balanceCached < originalTransaction.amount) {
      return res.status(400).json({
        error: 'Insufficient balance'
      });
    }

    // Create new transaction based on the original
    const newTransaction = new Transaction({
      userId: req.user._id,
      fromAccountId: account._id,
      to: originalTransaction.to,
      toName: originalTransaction.toName,
      amount: originalTransaction.amount,
      type: originalTransaction.type,
      category: originalTransaction.category,
      description: `Repeat of: ${originalTransaction.description || originalTransaction.to}`,
      status: 'pending',
      metadata: {
        originalTransactionId: originalTransaction._id,
        location: req.body.location,
        deviceInfo: req.get('User-Agent')
      }
    });

    await newTransaction.save();

    // Mock UPI processing (in real implementation, this would call UPI API)
    setTimeout(async () => {
      try {
        // Simulate success/failure
        const success = Math.random() > 0.1; // 90% success rate

        if (success) {
          await newTransaction.markCompleted();
          // Update account balance (mock)
          account.balanceCached -= originalTransaction.amount;
          await account.save();
        } else {
          await newTransaction.markFailed('Payment declined by bank');
        }
      } catch (error) {
        console.error('Repeat transaction processing error:', error);
      }
    }, 2000);

    res.status(201).json({
      success: true,
      message: 'Repeat transaction initiated successfully',
      transaction: {
        id: newTransaction._id,
        amount: newTransaction.amount,
        to: newTransaction.to,
        toName: newTransaction.toName,
        status: newTransaction.status,
        referenceId: newTransaction.referenceId,
        originalTransaction: {
          id: originalTransaction._id,
          description: originalTransaction.description
        }
      }
    });

  } catch (error) {
    console.error('Repeat transaction error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

module.exports = router;
