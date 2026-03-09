import React, { useState, useContext, useEffect } from 'react';
import { AuthContext, AccountContext } from './App';
import Transfer from './Transfer';

/**
 * Dashboard Component
 * Main dashboard showing user accounts and transaction history
 * Implements MVC pattern - Component = View, Context = Model
 */
const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const { accounts, selectedAccount, setSelectedAccount, fetchAccounts, getTransactionHistory } = useContext(AccountContext);
  
  const [transactions, setTransactions] = useState([]);
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAccounts = async () => {
      await fetchAccounts();
      setLoading(false);
    };
    loadAccounts();
  }, [fetchAccounts]);

  useEffect(() => {
    const loadTransactions = async () => {
      if (selectedAccount) {
        const txns = await getTransactionHistory(selectedAccount._id);
        setTransactions(txns);
      }
    };
    loadTransactions();
  }, [selectedAccount, getTransactionHistory]);

  const handleSelectAccount = (account) => {
    setSelectedAccount(account);
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const handleTransferSuccess = () => {
    setShowTransferForm(false);
    fetchAccounts();
    if (selectedAccount) {
      getTransactionHistory(selectedAccount._id).then(setTransactions);
    }
  };

  if (loading) {
    return <div className="container"><div className="loading">Loading...</div></div>;
  }

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1>🏦 Online Banking System</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="dashboard">
        {/* Sidebar - Accounts List */}
        <aside className="sidebar">
          <h2>Your Accounts</h2>
          <div className="accounts-list">
            {accounts.length === 0 ? (
              <p className="no-data">No accounts found</p>
            ) : (
              accounts.map((account) => (
                <div
                  key={account._id}
                  className={`account-card ${selectedAccount?._id === account._id ? 'active' : ''}`}
                  onClick={() => handleSelectAccount(account)}
                >
                  <div className="account-type">{account.accountType}</div>
                  <div className="account-number">{account.accountNumber.substring(0, 8)}****</div>
                  <div className="account-balance">₹ {account.balance.toLocaleString()}</div>
                  <div className="account-status">{account.status}</div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Main Panel - Account Details */}
        <main className="main-panel">
          {selectedAccount ? (
            <>
              {/* Account Details Section */}
              <section className="account-details">
                <h2>Account Details</h2>
                <div className="details-grid">
                  <div className="detail-item">
                    <label>Account Type:</label>
                    <span>{selectedAccount.accountType}</span>
                  </div>
                  <div className="detail-item">
                    <label>Account Number:</label>
                    <span>{selectedAccount.accountNumber}</span>
                  </div>
                  <div className="detail-item">
                    <label>Current Balance:</label>
                    <span className="balance">₹ {selectedAccount.balance.toLocaleString()}</span>
                  </div>
                  <div className="detail-item">
                    <label>Status:</label>
                    <span className={`status ${selectedAccount.status.toLowerCase()}`}>
                      {selectedAccount.status}
                    </span>
                  </div>
                  <div className="detail-item">
                    <label>Branch:</label>
                    <span>{selectedAccount.branch}</span>
                  </div>
                  <div className="detail-item">
                    <label>Created:</label>
                    <span>{new Date(selectedAccount.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </section>

              {/* Transfer Form */}
              {showTransferForm && (
                <Transfer
                  fromAccountId={selectedAccount._id}
                  onSuccess={handleTransferSuccess}
                  onCancel={() => setShowTransferForm(false)}
                />
              )}

              {!showTransferForm && (
                <button
                  className="btn-primary"
                  onClick={() => setShowTransferForm(true)}
                  style={{ marginTop: '20px' }}
                >
                  💸 Make a Transfer
                </button>
              )}

              {/* Transaction History Section */}
              <section className="transaction-history">
                <h2>Recent Transactions</h2>
                {transactions.length === 0 ? (
                  <p className="no-data">No transactions yet</p>
                ) : (
                  <div className="transactions-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Reference #</th>
                          <th>Type</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((txn) => (
                          <tr key={txn._id}>
                            <td>{txn.referenceNumber}</td>
                            <td>{txn.type}</td>
                            <td>₹ {txn.amount.toLocaleString()}</td>
                            <td>
                              <span className={`status ${txn.status.toLowerCase()}`}>
                                {txn.status}
                              </span>
                            </td>
                            <td>{new Date(txn.timestamp).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : (
            <div className="no-data">Select an account to view details</div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
