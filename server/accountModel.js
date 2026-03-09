/**
 * Account Model
 * Domain Class: Account
 * Manages bank accounts for users
 */

const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    accountNumber: {
      type: String,
      required: [true, 'Account number is required'],
      unique: true,
      minlength: 8,
      maxlength: 20
    },
    accountType: {
      type: String,
      enum: ['SAVINGS', 'CHECKING', 'CURRENT'],
      default: 'SAVINGS'
    },
    balance: {
      type: Number,
      default: 0,
      min: [0, 'Balance cannot be negative']
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'FROZEN'],
      default: 'ACTIVE'
    },
    branch: {
      type: String,
      default: 'Main Branch'
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    collection: 'accounts'
  }
);

// Index for faster queries
accountSchema.index({ userId: 1 });
accountSchema.index({ accountNumber: 1 });

// Generate account number - Factory Pattern
accountSchema.statics.generateAccountNumber = function() {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `ACC${timestamp}${random}`;
};

// Add funds to account
accountSchema.methods.addFunds = async function(amount) {
  if (amount <= 0) {
    throw new Error('Amount must be greater than 0');
  }
  this.balance += amount;
  this.updatedAt = new Date();
  return await this.save();
};

// Withdraw funds from account
accountSchema.methods.withdrawFunds = async function(amount) {
  if (amount <= 0) {
    throw new Error('Amount must be greater than 0');
  }
  if (this.balance < amount) {
    throw new Error('Insufficient balance');
  }
  this.balance -= amount;
  this.updatedAt = new Date();
  return await this.save();
};

module.exports = mongoose.model('Account', accountSchema);
