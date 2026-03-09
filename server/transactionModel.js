/**
 * Transaction Model
 * Domain Class: Transaction
 * State Chart: PENDING -> PROCESSING -> COMPLETED/FAILED
 */

const mongoose = require('mongoose');
const crypto = require('crypto');

const transactionSchema = new mongoose.Schema(
  {
    fromAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Source account is required']
    },
    toAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Destination account is required']
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0']
    },
    type: {
      type: String,
      enum: ['TRANSFER', 'DEPOSIT', 'WITHDRAWAL'],
      default: 'TRANSFER'
    },
    status: {
      type: String,
      enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
      default: 'PENDING'
    },
    description: {
      type: String,
      maxlength: 200
    },
    transactionHash: {
      type: String // For integrity verification
    },
    failureReason: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    completedAt: Date,
    referenceNumber: {
      type: String,
      unique: true
    }
  },
  {
    collection: 'transactions'
  }
);

// Index for faster queries - Performance Optimization
transactionSchema.index({ fromAccountId: 1 });
transactionSchema.index({ toAccountId: 1 });
transactionSchema.index({ timestamp: -1 });
transactionSchema.index({ status: 1 });

// Generate reference number and hash before saving
transactionSchema.pre('save', function(next) {
  if (!this.referenceNumber) {
    this.referenceNumber = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }

  // Generate transaction hash for integrity
  const data = `${this.fromAccountId}${this.toAccountId}${this.amount}${this.timestamp}`;
  this.transactionHash = crypto.createHash('sha256').update(data).digest('hex');

  next();
});

// State transition method - State Chart Pattern
transactionSchema.methods.markAsProcessing = async function() {
  if (this.status !== 'PENDING') {
    throw new Error('Only pending transactions can be marked as processing');
  }
  this.status = 'PROCESSING';
  return await this.save();
};

transactionSchema.methods.markAsCompleted = async function() {
  if (this.status !== 'PROCESSING') {
    throw new Error('Only processing transactions can be marked as completed');
  }
  this.status = 'COMPLETED';
  this.completedAt = new Date();
  return await this.save();
};

transactionSchema.methods.markAsFailed = async function(reason) {
  this.status = 'FAILED';
  this.failureReason = reason;
  this.completedAt = new Date();
  return await this.save();
};

// Integrity verification method
transactionSchema.methods.verifyIntegrity = function() {
  const data = `${this.fromAccountId}${this.toAccountId}${this.amount}${this.timestamp}`;
  const hash = crypto.createHash('sha256').update(data).digest('hex');
  return hash === this.transactionHash;
};

module.exports = mongoose.model('Transaction', transactionSchema);
