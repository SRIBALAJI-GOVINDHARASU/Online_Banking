/**
 * Middleware Module
 * Authentication, error handling, logging, and rate limiting
 * OOSE Pattern: Middleware - Cross-cutting concerns
 */

const jwt = require('jsonwebtoken');
const User = require('./userModel');

class AuthMiddleware {
  /**
   * JWT Token Verification
   * Validates token and attaches user to request
   */
  static async verifyToken(req, res, next) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return res.status(401).json({ message: 'No token provided' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  }

  /**
   * Role-Based Access Control
   * Ensures user has required role
   */
  static authorize(...allowedRoles) {
    return (req, res, next) => {
      if (!allowedRoles.includes(req.user?.role)) {
        return res.status(403).json({ message: 'Unauthorized access' });
      }
      next();
    };
  }

  /**
   * Rate Limiting Middleware
   * Prevents API abuse
   */
  static rateLimit(req, res, next) {
    const ip = req.ip;
    const key = `${ip}-${Math.floor(Date.now() / 60000)}`;
    
    // Simple rate limit: 60 requests per minute
    if (!this.requests) this.requests = {};
    this.requests[key] = (this.requests[key] || 0) + 1;
    
    if (this.requests[key] > 100) {
      return res.status(429).json({ message: 'Too many requests' });
    }
    
    next();
  }
}

class ErrorHandler {
  /**
   * Global Error Handler
   * Catches all errors and returns consistent error format
   */
  static handle(err, req, res, next) {
    console.error('Error:', err);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
      error: true,
      statusCode,
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  }

  /**
   * Log Errors and Audit Trail
   */
  static async logActivity(userId, action, details) {
    try {
      const AuditLog = require('./auditLogModel');
      await AuditLog.create({
        userId,
        action,
        details,
        timestamp: new Date(),
        ipAddress: details.ipAddress || 'Unknown'
      });
    } catch (error) {
      console.error('Audit logging error:', error);
    }
  }
}

class ValidationMiddleware {
  /**
   * Validate request body
   */
  static validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  /**
   * Validate password strength
   */
  static validatePassword(password) {
    // Min 6 chars, at least one letter and one number
    return password && password.length >= 6 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password);
  }

  /**
   * Validate account number format
   */
  static validateAccountNumber(accountNumber) {
    return accountNumber && accountNumber.length >= 8 && accountNumber.length <= 20;
  }

  /**
   * Validate transfer amount
   */
  static validateAmount(amount) {
    return amount && !isNaN(amount) && amount > 0 && amount <= 1000000;
  }
}

module.exports = {
  AuthMiddleware,
  ErrorHandler,
  ValidationMiddleware
};
