/**
 * Controllers Module
 * Business Logic Implementation
 * OOSE Patterns: Factory, Observer, DAO
 */

const jwt = require('jsonwebtoken');
const User = require('./userModel');
const Account = require('./accountModel');
const Transaction = require('./transactionModel');
const AuditLog = require('./auditLogModel');
const { ValidationMiddleware, ErrorHandler } = require('./middleware');

class UserController {
  /**
   * User Registration - Factory Pattern
   * Creates new user with validation
   */
  static async register(req, res) {
    try {
      const { name, email, password, confirmPassword } = req.body;

      // Validation
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      if (!ValidationMiddleware.validateEmail(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
      }

      if (!ValidationMiddleware.validatePassword(password)) {
        return res.status(400).json({ message: 'Password must be at least 6 characters with letters and numbers' });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({ message: 'Passwords do not match' });
      }

      // Check if user exists
      let user = await User.findOne({ email });
      if (user) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Create new user
      user = new User({ name, email, password, role: 'CUSTOMER', status: 'ACTIVE' });
      await user.save();

      // Create default savings account
      const account = await Account.create({
        userId: user._id,
        accountNumber: Account.generateAccountNumber(),
        accountType: 'SAVINGS',
        balance: 0,
        status: 'ACTIVE'
      });

      // Log audit trail
      await AuditLog.create({
        userId: user._id,
        action: 'REGISTER',
        status: 'SUCCESS',
        ipAddress: req.ip
      });

      res.status(201).json({
        message: 'User registered successfully',
        user: { id: user._id, name: user.name, email: user.email },
        account: { accountNumber: account.accountNumber, balance: account.balance }
      });
    } catch (error) {
      ErrorHandler.logActivity(null, 'SYSTEM_ERROR', { error: error.message });
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * User Login
   * Generates JWT token for authenticated sessions
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }

      // Check user with password field
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Verify password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      if (user.status !== 'ACTIVE') {
        return res.status(403).json({ message: 'Account is suspended or inactive' });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Log audit trail
      await AuditLog.create({
        userId: user._id,
        action: 'LOGIN',
        status: 'SUCCESS',
        ipAddress: req.ip
      });

      res.json({
        message: 'Login successful',
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role }
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * Get user profile with accounts
   */
  static async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.id).populate('accounts');
      const accounts = await Account.find({ userId: req.user.id });

      res.json({
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        accounts
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * Change password
   */
  static async changePassword(req, res) {
    try {
      const { currentPassword, newPassword, confirmPassword } = req.body;

      const user = await User.findById(req.user.id).select('+password');

      // Verify current password
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }

      if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: 'New passwords do not match' });
      }

      if (!ValidationMiddleware.validatePassword(newPassword)) {
        return res.status(400).json({ message: 'Password must be at least 6 characters with letters and numbers' });
      }

      user.password = newPassword;
      await user.save();

      await AuditLog.create({
        userId: user._id,
        action: 'CHANGE_PASSWORD',
        status: 'SUCCESS',
        ipAddress: req.ip
      });

      res.json({ message: 'Password changed successfully' });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

class AccountController {
  /**
   * Get all accounts for user
   */
  static async getAccounts(req, res) {
    try {
      const accounts = await Account.find({ userId: req.user.id });

      await AuditLog.create({
        userId: req.user.id,
        action: 'VIEW_ACCOUNT',
        details: { accountCount: accounts.length },
        ipAddress: req.ip
      });

      res.json({ accounts });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * Get single account details
   */
  static async getAccount(req, res) {
    try {
      const { accountId } = req.params;
      const account = await Account.findById(accountId);

      if (!account) {
        return res.status(404).json({ message: 'Account not found' });
      }

      if (account.userId.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Unauthorized access to this account' });
      }

      res.json({ account });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * Create new account - Factory Pattern
   */
  static async createAccount(req, res) {
    try {
      const { accountType } = req.body;

      const accountNumber = Account.generateAccountNumber();
      const account = await Account.create({
        userId: req.user.id,
        accountNumber,
        accountType: accountType || 'SAVINGS',
        balance: 0,
        status: 'ACTIVE'
      });

      res.status(201).json({
        message: 'Account created successfully',
        account
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

class TransactionController {
  /**
   * Create fund transfer
   * State Chart Pattern: PENDING -> PROCESSING -> COMPLETED
   */
  static async transfer(req, res) {
    try {
      const { fromAccountId, toAccountNumber, amount, description } = req.body;

      // Validation
      if (!fromAccountId || !toAccountNumber || !amount) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      if (!ValidationMiddleware.validateAmount(amount)) {
        return res.status(400).json({ message: 'Invalid amount' });
      }

      // Get source account
      const fromAccount = await Account.findById(fromAccountId);
      if (!fromAccount) {
        return res.status(404).json({ message: 'Source account not found' });
      }

      if (fromAccount.userId.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Unauthorized access to source account' });
      }

      if (fromAccount.status !== 'ACTIVE') {
        return res.status(400).json({ message: 'Source account is not active' });
      }

      // Get destination account
      const toAccount = await Account.findOne({ accountNumber: toAccountNumber });
      if (!toAccount) {
        return res.status(404).json({ message: 'Destination account not found' });
      }

      if (toAccount.status !== 'ACTIVE') {
        return res.status(400).json({ message: 'Destination account is not active' });
      }

      // Check balance
      if (fromAccount.balance < amount) {
        return res.status(400).json({ message: 'Insufficient balance' });
      }

      // Create transaction in PENDING state
      const transaction = await Transaction.create({
        fromAccountId: fromAccount._id,
        toAccountId: toAccount._id,
        amount,
        type: 'TRANSFER',
        status: 'PENDING',
        description: description || `Transfer to ${toAccount.accountNumber}`
      });

      // Process transaction
      await transaction.markAsProcessing();

      // Perform actual transfer
      try {
        await fromAccount.withdrawFunds(amount);
        await toAccount.addFunds(amount);

        // Mark as completed - Observer Pattern (transaction completion event)
        await transaction.markAsCompleted();

        // Log successful transaction
        await AuditLog.create({
          userId: req.user.id,
          action: 'TRANSFER_COMPLETED',
          details: {
            transactionId: transaction._id,
            fromAccount: fromAccount.accountNumber,
            toAccount: toAccount.accountNumber,
            amount
          },
          status: 'SUCCESS',
          ipAddress: req.ip
        });

        res.status(201).json({
          message: 'Transfer completed successfully',
          transaction: {
            referenceNumber: transaction.referenceNumber,
            status: transaction.status,
            amount: transaction.amount,
            completedAt: transaction.completedAt
          }
        });
      } catch (error) {
        await transaction.markAsFailed(error.message);

        await AuditLog.create({
          userId: req.user.id,
          action: 'TRANSFER_COMPLETED',
          details: { error: error.message },
          status: 'FAILED',
          ipAddress: req.ip
        });

        res.status(400).json({ message: error.message });
      }
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * Get transaction history
   */
  static async getTransactionHistory(req, res) {
    try {
      const { accountId } = req.params;

      const account = await Account.findById(accountId);
      if (!account || account.userId.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Unauthorized access' });
      }

      const transactions = await Transaction.find({
        $or: [
          { fromAccountId: accountId },
          { toAccountId: accountId }
        ]
      }).sort({ timestamp: -1 }).limit(50);

      await AuditLog.create({
        userId: req.user.id,
        action: 'VIEW_TRANSACTION',
        details: { accountId },
        ipAddress: req.ip
      });

      res.json({ transactions });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * Get transaction details
   */
  static async getTransaction(req, res) {
    try {
      const { transactionId } = req.params;

      const transaction = await Transaction.findById(transactionId)
        .populate('fromAccountId')
        .populate('toAccountId');

      if (!transaction) {
        return res.status(404).json({ message: 'Transaction not found' });
      }

      // Verify integrity
      if (!transaction.verifyIntegrity()) {
        console.warn('Transaction integrity check failed:', transactionId);
      }

      res.json({ transaction });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

class AdminController {
  /**
   * Get all users - Admin only
   */
  static async getAllUsers(req, res) {
    try {
      const users = await User.find().select('-password');
      res.json({ users });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * Get audit trail - Admin only
   */
  static async getAuditTrail(req, res) {
    try {
      const { userId, action, days } = req.query;

      let auditLogs;
      if (userId) {
        auditLogs = await AuditLog.getUserAuditTrail(userId, parseInt(days) || 30);
      } else if (action) {
        auditLogs = await AuditLog.getActionAuditTrail(action, parseInt(days) || 30);
      } else {
        auditLogs = await AuditLog.find().sort({ timestamp: -1 }).limit(100);
      }

      res.json({ auditLogs });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  /**
   * Get system statistics - Admin only
   */
  static async getStatistics(req, res) {
    try {
      const totalUsers = await User.countDocuments();
      const totalAccounts = await Account.countDocuments();
      const totalTransactions = await Transaction.countDocuments();
      const completedTransactions = await Transaction.countDocuments({ status: 'COMPLETED' });
      const totalVolume = await Transaction.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]);

      res.json({
        users: totalUsers,
        accounts: totalAccounts,
        transactions: totalTransactions,
        completedTransactions,
        volumeProcessed: totalVolume[0]?.total || 0
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
}

module.exports = {
  UserController,
  AccountController,
  TransactionController,
  AdminController
};
