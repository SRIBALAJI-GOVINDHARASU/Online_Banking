/**
 * Audit Log Model
 * Domain Class: AuditLog
 * Tracks all system activities for security and compliance
 */

const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    action: {
      type: String,
      required: true,
      enum: [
        'LOGIN', 'LOGOUT', 'REGISTER',
        'VIEW_ACCOUNT', 'VIEW_TRANSACTION',
        'CREATE_TRANSFER', 'TRANSFER_COMPLETED',
        'CHANGE_PASSWORD', 'UPDATE_PROFILE',
        'ADMIN_CREATE_USER', 'ADMIN_UPDATE_USER',
        'ADMIN_DELETE_USER', 'SYSTEM_ERROR'
      ]
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    ipAddress: String,
    userAgent: String,
    status: {
      type: String,
      enum: ['SUCCESS', 'FAILED'],
      default: 'SUCCESS'
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    collection: 'auditlogs'
  }
);

// Indexes for fast queries
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ ipAddress: 1 });

// Method to retrieve audit trail for a user
auditLogSchema.statics.getUserAuditTrail = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return await this.find({
    userId,
    timestamp: { $gte: startDate }
  }).sort({ timestamp: -1 });
};

// Method to retrieve audit trail for a specific action
auditLogSchema.statics.getActionAuditTrail = async function(action, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return await this.find({
    action,
    timestamp: { $gte: startDate }
  }).sort({ timestamp: -1 });
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
