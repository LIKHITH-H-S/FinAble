const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  provider: {
    type: String,
    required: true,
    enum: ['sbi', 'hdfc', 'icici', 'axis', 'pnb', 'other']
  },
  accountIdentifier: {
    type: String,
    required: true,
    trim: true
  },
  accountType: {
    type: String,
    enum: ['savings', 'current', 'salary'],
    default: 'savings'
  },
  balanceCached: {
    type: Number,
    default: 0,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  linkedAt: {
    type: Date,
    default: Date.now
  },
  lastSync: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Compound index to ensure unique account per user per provider
accountSchema.index({ userId: 1, provider: 1 }, { unique: true });

module.exports = mongoose.model('Account', accountSchema);
