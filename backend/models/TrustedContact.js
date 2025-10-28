const mongoose = require('mongoose');

const trustedContactSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  mobileNumber: {
    type: String,
    required: true,
    match: [/^[6-9]\d{9}$/, 'Please enter a valid Indian mobile number']
  },
  relationship: {
    type: String,
    required: true,
    enum: ['Parent', 'Friend', 'Caregiver', 'Son', 'Daughter', 'Husband', 'Wife', 'Sibling', 'Other'],
    default: 'Friend'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure a user can have only one active trusted contact
trustedContactSchema.index({ userId: 1, isActive: 1 }, { unique: true, partialFilterExpression: { isActive: true } });

module.exports = mongoose.model('TrustedContact', trustedContactSchema);
