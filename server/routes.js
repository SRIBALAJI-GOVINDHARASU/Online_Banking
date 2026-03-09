/**
 * Routes Module
 * RESTful API endpoints for Online Banking System
 * Implements proper separation of concerns and design patterns
 */

const express = require('express');
const router = express.Router();
const { AuthMiddleware, ValidationMiddleware } = require('./middleware');
const {
  UserController,
  AccountController,
  TransactionController,
  AdminController
} = require('./controllers');

// ==================== USER ROUTES ====================

/**
 * POST /api/register
 * Public endpoint for user registration
 */
router.post('/register', UserController.register);

/**
 * POST /api/login
 * Public endpoint for user login
 */
router.post('/login', UserController.login);

/**
 * GET /api/profile
 * Protected: Get current user profile
 */
router.get('/profile', AuthMiddleware.verifyToken, UserController.getProfile);

/**
 * POST /api/change-password
 * Protected: Change user password
 */
router.post('/change-password', AuthMiddleware.verifyToken, UserController.changePassword);

// ==================== ACCOUNT ROUTES ====================

/**
 * GET /api/accounts
 * Protected: Get all accounts for current user
 */
router.get('/accounts', AuthMiddleware.verifyToken, AccountController.getAccounts);

/**
 * GET /api/accounts/:accountId
 * Protected: Get specific account details
 */
router.get('/accounts/:accountId', AuthMiddleware.verifyToken, AccountController.getAccount);

/**
 * POST /api/accounts
 * Protected: Create new account
 */
router.post('/accounts', AuthMiddleware.verifyToken, AccountController.createAccount);

// ==================== TRANSACTION ROUTES ====================

/**
 * POST /api/transfer
 * Protected: Create fund transfer
 */
router.post('/transfer', AuthMiddleware.verifyToken, TransactionController.transfer);

/**
 * GET /api/transactions/:accountId
 * Protected: Get transaction history for account
 */
router.get('/transactions/:accountId', AuthMiddleware.verifyToken, TransactionController.getTransactionHistory);

/**
 * GET /api/transactions/details/:transactionId
 * Protected: Get transaction details with integrity verification
 */
router.get('/transactions/details/:transactionId', AuthMiddleware.verifyToken, TransactionController.getTransaction);

// ==================== ADMIN ROUTES ====================

/**
 * GET /api/admin/users
 * Protected: Admin only - Get all users
 */
router.get('/admin/users', AuthMiddleware.verifyToken, AuthMiddleware.authorize('ADMIN'), AdminController.getAllUsers);

/**
 * GET /api/admin/audit-trail
 * Protected: Admin only - Get audit trail logs
 */
router.get('/admin/audit-trail', AuthMiddleware.verifyToken, AuthMiddleware.authorize('ADMIN'), AdminController.getAuditTrail);

/**
 * GET /api/admin/statistics
 * Protected: Admin only - Get system statistics
 */
router.get('/admin/statistics', AuthMiddleware.verifyToken, AuthMiddleware.authorize('ADMIN'), AdminController.getStatistics);

// ==================== HEALTH CHECK ====================

/**
 * GET /api/health
 * Public: Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({ status: 'Online Banking System is running', timestamp: new Date() });
});

module.exports = router;