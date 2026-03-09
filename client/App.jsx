import React, { createContext, useState, useEffect, useCallback } from 'react';

/**
 * Auth Context
 * State Management: Context API
 * Manages user authentication and session
 * OOSE Pattern: Observer - Context notifies components of state changes
 */
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_BASE = 'http://localhost:5000/api';

  /**
   * Register user
   */
  const register = useCallback(async (name, email, password, confirmPassword) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, confirmPassword })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setError(null);
      return { success: true, message: 'Registration successful!' };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  }, [API_BASE]);

  /**
   * Login user
   */
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      return { success: true, message: 'Login successful!' };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  }, [API_BASE]);

  /**
   * Logout user
   */
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  /**
   * Get current user profile
   */
  const getProfile = useCallback(async () => {
    if (!token) return null;
    try {
      const res = await fetch(`${API_BASE}/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to fetch profile');
      const data = await res.json();
      setUser(data.user);
      return data;
    } catch (err) {
      console.error(err);
      return null;
    }
  }, [token, API_BASE]);

  // Initialize from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const value = {
    user,
    token,
    loading,
    error,
    register,
    login,
    logout,
    getProfile,
    isAuthenticated: !!token
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Account Context
 * Manages accounts and account operations
 */
export const AccountContext = createContext();

export const AccountProvider = ({ children }) => {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const token = localStorage.getItem('token');

  const API_BASE = 'http://localhost:5000/api';

  /**
   * Fetch all accounts
   */
  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/accounts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to fetch accounts');
      const data = await res.json();
      setAccounts(data.accounts);
      return data.accounts;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, [token, API_BASE]);

  /**
   * Get transaction history
   */
  const getTransactionHistory = useCallback(async (accountId) => {
    if (!token) return [];
    try {
      const res = await fetch(`${API_BASE}/transactions/${accountId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to fetch transactions');
      const data = await res.json();
      return data.transactions;
    } catch (err) {
      console.error(err);
      return [];
    }
  }, [token, API_BASE]);

  const value = {
    accounts,
    selectedAccount,
    setSelectedAccount,
    loading,
    error,
    fetchAccounts,
    getTransactionHistory
  };

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
};

/**
 * Transaction Context
 * Manages transaction operations
 */
export const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const token = localStorage.getItem('token');

  const API_BASE = 'http://localhost:5000/api';

  /**
   * Create transfer
   */
  const createTransfer = useCallback(async (fromAccountId, toAccountNumber, amount, description) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/transfer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fromAccountId, toAccountNumber, amount, description })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      return { success: true, transaction: data.transaction };
    } catch (err) {
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(false);
    }
  }, [token, API_BASE]);

  const value = {
    transactions,
    loading,
    error,
    createTransfer
  };

  return <TransactionContext.Provider value={value}>{children}</TransactionContext.Provider>;
};
