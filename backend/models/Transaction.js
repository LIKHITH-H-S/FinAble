const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fromAccountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: function() {
      return this.type === 'debit';
    }
  },
  to: {
    type: String,
    required: true,
    trim: true
  },
  toName: {
    type: String,
    trim: true
  },
  amount: {
    type: Number,
    required: true,
    min: [0.01, 'Amount must be greater than 0']
  },
  type: {
    type: String,
    enum: ['credit', 'debit'],
    required: true
  },
  category: {
    type: String,
    enum: ['transfer', 'payment', 'received', 'refund', 'fee', 'other'],
    default: 'transfer'
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  description: {
    type: String,
    trim: true,
    maxlength: [255, 'Description cannot exceed 255 characters']
  },
  referenceId: {
    type: String,
    unique: true,
    sparse: true // Only indexed if not null
  },
  upiTransactionId: {
    type: String,
    sparse: true
  },
  metadata: {
    location: String,
    deviceInfo: String,
    notes: String
  },
  completedAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ referenceId: 1 });

// Virtual for balance after transaction
transactionSchema.virtual('balanceAfter').get(function() {
  // This would need to be calculated based on running balance
  // For now, returning null as it requires complex aggregation
  return null;
});

// Method to mark transaction as completed
transactionSchema.methods.markCompleted = function() {
  this.status = 'completed';
  this.completedAt = new Date();
  return this.save();
};

// Method to mark transaction as failed
transactionSchema.methods.markFailed = function(reason) {
  this.status = 'failed';
  this.metadata.failureReason = reason;
  return this.save();
};

module.exports = mongoose.model('Transaction', transactionSchema);
