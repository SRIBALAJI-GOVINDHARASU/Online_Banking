import React, { useState, useContext } from 'react';
import { TransactionContext } from './App';

/**
 * Transfer Component
 * Form for creating fund transfers
 * Implements form validation and error handling
 */
const Transfer = ({ fromAccountId, onSuccess, onCancel }) => {
  const { createTransfer, loading, error } = useContext(TransactionContext);
  
  const [formData, setFormData] = useState({
    toAccountNumber: '',
    amount: '',
    description: ''
  });
  
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setFormError('');
  };

  const validateForm = () => {
    if (!formData.toAccountNumber.trim()) {
      setFormError('Destination account number is required');
      return false;
    }

    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      setFormError('Please enter a valid amount greater than 0');
      return false;
    }

    if (parseFloat(formData.amount) > 1000000) {
      setFormError('Amount exceeds maximum limit of 10,00,000');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const result = await createTransfer(
      fromAccountId,
      formData.toAccountNumber,
      parseFloat(formData.amount),
      formData.description
    );

    if (result.success) {
      setSuccessMessage(`✓ Transfer successful! Reference: ${result.transaction.referenceNumber}`);
      setFormData({ toAccountNumber: '', amount: '', description: '' });
      
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } else {
      setFormError(result.message);
    }
  };

  return (
    <div className="transfer-form">
      <h2>Fund Transfer</h2>
      
      {successMessage && <div className="alert alert-success">{successMessage}</div>}
      {formError && <div className="alert alert-error">{formError}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="toAccountNumber">Destination Account Number *</label>
          <input
            type="text"
            id="toAccountNumber"
            name="toAccountNumber"
            value={formData.toAccountNumber}
            onChange={handleChange}
            placeholder="Enter account number (min 8 digits)"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount (₹) *</label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="Enter amount"
            step="0.01"
            min="0"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (Optional)</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter transaction description"
            rows="3"
            disabled={loading}
            maxLength="200"
          />
          <small>{formData.description.length}/200</small>
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'Processing...' : '✓ Confirm Transfer'}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default Transfer;
