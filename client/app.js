/**
 * Online Banking System - Frontend
 * Vanilla JavaScript Implementation (No Build Process Required)
 * Works directly in browser
 */

const API_URL = 'http://localhost:5000/api';

// ==================== STATE MANAGEMENT ====================
let authState = {
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token')
};

// ==================== UTILITY FUNCTIONS ====================
function showPage(pageName) {
  document.querySelectorAll('[data-page]').forEach(el => {
    el.style.display = 'none';
  });
  const page = document.querySelector(`[data-page="${pageName}"]`);
  if (page) page.style.display = 'block';
}

function showAlert(message, type = 'info') {
  const alertDiv = document.createElement('div');
  alertDiv.className = `alert alert-${type}`;
  alertDiv.textContent = message;
  document.body.insertBefore(alertDiv, document.body.firstChild);
  setTimeout(() => alertDiv.remove(), 4000);
}

function setLoading(elementId, isLoading) {
  const btn = document.getElementById(elementId);
  if (btn) {
    btn.disabled = isLoading;
    btn.textContent = isLoading ? 'Processing...' : btn.dataset.originalText || btn.textContent;
  }
}

async function apiCall(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (authState.token) {
    headers['Authorization'] = `Bearer ${authState.token}`;
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API Error');
    }

    return data;
  } catch (error) {
    showAlert(error.message, 'error');
    throw error;
  }
}

// ==================== AUTHENTICATION ====================

async function register() {
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const confirmPassword = document.getElementById('register-confirm-password').value;

  if (!name || !email || !password || !confirmPassword) {
    showAlert('All fields are required', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showAlert('Passwords do not match', 'error');
    return;
  }

  try {
    setLoading('register-btn', true);
    const result = await apiCall('/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, confirmPassword })
    });

    showAlert('✓ Registration successful! Please login.', 'success');
    document.getElementById('register-form').reset();
    showPage('login');
  } finally {
    setLoading('register-btn', false);
  }
}

async function login() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    showAlert('Email and password are required', 'error');
    return;
  }

  try {
    setLoading('login-btn', true);
    const result = await apiCall('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    authState.token = result.token;
    authState.user = result.user;
    authState.isAuthenticated = true;

    localStorage.setItem('token', result.token);
    localStorage.setItem('user', JSON.stringify(result.user));

    showAlert('✓ Login successful!', 'success');
    document.getElementById('login-form').reset();
    loadDashboard();
    showPage('dashboard');
  } finally {
    setLoading('login-btn', false);
  }
}

function logout() {
  authState = {
    user: null,
    token: null,
    isAuthenticated: false
  };
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  showAlert('Logged out successfully', 'success');
  showPage('login');
  document.getElementById('login-form').reset();
}

// ==================== DASHBOARD ====================

async function loadDashboard() {
  try {
    document.getElementById('user-name').textContent = authState.user?.name || 'User';
    await loadAccounts();
  } catch (error) {
    console.error('Dashboard load error:', error);
  }
}

async function loadAccounts() {
  try {
    const result = await apiCall('/accounts');
    const accountsList = document.getElementById('accounts-list');
    accountsList.innerHTML = '';

    if (result.accounts.length === 0) {
      accountsList.innerHTML = '<p class="no-data">No accounts found</p>';
      return;
    }

    result.accounts.forEach(account => {
      const card = document.createElement('div');
      card.className = 'account-card';
      card.innerHTML = `
        <div class="account-type">${account.accountType}</div>
        <div class="account-number">${account.accountNumber.substring(0, 8)}****</div>
        <div class="account-balance">₹ ${account.balance.toLocaleString()}</div>
        <div class="account-status">${account.status}</div>
      `;
      card.onclick = () => selectAccount(account);
      accountsList.appendChild(card);
    });
  } catch (error) {
    console.error('Load accounts error:', error);
  }
}

let selectedAccount = null;

async function selectAccount(account) {
  selectedAccount = account;

  // Update UI
  document.querySelectorAll('.account-card').forEach(card => {
    card.classList.remove('active');
  });
  event.currentTarget.classList.add('active');

  // Show account details
  document.getElementById('account-type').textContent = account.accountType;
  document.getElementById('account-number').textContent = account.accountNumber;
  document.getElementById('account-balance').textContent = `₹ ${account.balance.toLocaleString()}`;
  document.getElementById('account-status').textContent = account.status;
  document.getElementById('account-branch').textContent = account.branch;
  document.getElementById('account-created').textContent = new Date(account.createdAt).toLocaleDateString();

  // Load transactions
  await loadTransactions(account._id);
}

async function loadTransactions(accountId) {
  try {
    const result = await apiCall(`/transactions/${accountId}`);
    const tableBody = document.getElementById('transactions-body');
    tableBody.innerHTML = '';

    if (result.transactions.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="no-data">No transactions yet</td></tr>';
      return;
    }

    result.transactions.forEach(txn => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${txn.referenceNumber}</td>
        <td>${txn.type}</td>
        <td>₹ ${txn.amount.toLocaleString()}</td>
        <td><span class="status status-${txn.status.toLowerCase()}">${txn.status}</span></td>
        <td>${new Date(txn.timestamp).toLocaleDateString()}</td>
      `;
      tableBody.appendChild(row);
    });
  } catch (error) {
    console.error('Load transactions error:', error);
  }
}

async function createTransfer() {
  if (!selectedAccount) {
    showAlert('Please select an account first', 'error');
    return;
  }

  const toAccountNumber = document.getElementById('transfer-to-account').value.trim();
  const amount = parseFloat(document.getElementById('transfer-amount').value);
  const description = document.getElementById('transfer-description').value.trim();

  if (!toAccountNumber || !amount || amount <= 0) {
    showAlert('Please fill in all required fields', 'error');
    return;
  }

  try {
    setLoading('transfer-btn', true);
    const result = await apiCall('/transfer', {
      method: 'POST',
      body: JSON.stringify({
        fromAccountId: selectedAccount._id,
        toAccountNumber,
        amount,
        description
      })
    });

    showAlert(`✓ Transfer successful! Reference: ${result.transaction.referenceNumber}`, 'success');
    document.getElementById('transfer-form').reset();
    
    // Reload accounts and transactions
    await loadAccounts();
    if (selectedAccount) {
      selectAccount(selectedAccount);
    }
  } finally {
    setLoading('transfer-btn', false);
  }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  // Set original text for buttons
  document.querySelectorAll('button').forEach(btn => {
    btn.dataset.originalText = btn.textContent;
  });

  // Check if user is already logged in
  if (authState.isAuthenticated) {
    authState.user = JSON.parse(localStorage.getItem('user') || '{}');
    loadDashboard();
    showPage('dashboard');
  } else {
    showPage('login');
  }
});
