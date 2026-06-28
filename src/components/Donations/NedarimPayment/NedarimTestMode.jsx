'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiX, FiCheck, FiAlertCircle, FiCreditCard } from 'react-icons/fi';

const BRAND_ACCENT = 'var(--brand-accent)';

const NedarimTestMode = ({
  donationData,
  campaignData,
  isOpen,
  onClose,
  onSuccess,
  onError,
}) => {
  const [testPaymentStep, setTestPaymentStep] = useState('form'); // 'form', 'processing', 'success', 'error'
  const [selectedOutcome, setSelectedOutcome] = useState('success');

  // Get currency symbol
  const getCurrencySymbol = (currency) => {
    const symbols = {
      'ILS': '₪',
      'USD': '$',
      'EUR': '€'
    };
    return symbols[currency] || currency;
  };

  const handleTestPayment = async () => {
    setTestPaymentStep('processing');
    
    // Simulate payment processing delay
    setTimeout(() => {
      if (selectedOutcome === 'success') {
        // Simulate successful payment response
        const mockSuccessResponse = {
          Success: true,
          TransactionId: `TEST_${Date.now()}`,
          Amount: donationData.amount,
          Reference: `REF_${donationData.id}`,
          status: 'success'
        };
        
        setTestPaymentStep('success');
        setTimeout(() => onSuccess(mockSuccessResponse), 1500);
        
      } else if (selectedOutcome === 'error') {
        // Simulate payment error
        const mockErrorResponse = {
          Success: false,
          Error: 'Test payment failure - insufficient funds',
          ErrorCode: 'TEST_ERROR_001',
          status: 'error'
        };
        
        setTestPaymentStep('error');
        setTimeout(() => onError(mockErrorResponse), 1500);
        
      } else if (selectedOutcome === 'cancel') {
        // Simulate user cancellation
        setTestPaymentStep('form');
        onClose();
      }
    }, 2000);
  };

  useEffect(() => {
    if (!isOpen) {
      setTestPaymentStep('form');
      setSelectedOutcome('success');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <motion.div 
      className="nedarim-payment-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div 
        className="nedarim-payment-modal"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '500px' }}
      >
        <div className="nedarim-payment-header">
          <h3 style={{ color: BRAND_ACCENT }}>
            🧪 TEST MODE - Donate {getCurrencySymbol(donationData?.currency || 'ILS')}{donationData?.amount}
          </h3>
          <button 
            className="close-button" 
            onClick={onClose}
            aria-label="Close payment"
          >
            <FiX />
          </button>
        </div>

        <div className="nedarim-payment-content" style={{ padding: '30px', textAlign: 'center' }}>
          {testPaymentStep === 'form' && (
            <div>
              <div style={{ 
                backgroundColor: '#fff3cd', 
                color: '#856404', 
                padding: '15px', 
                borderRadius: '8px', 
                marginBottom: '20px',
                border: '1px solid #ffeaa7'
              }}>
                <FiAlertCircle style={{ marginRight: '8px' }} />
                <strong>Test Mode Active</strong> - No real payment will be processed
              </div>

              <div style={{ marginBottom: '30px' }}>
                <h4 style={{ marginBottom: '15px', color: BRAND_ACCENT }}>
                  Simulate Payment Outcome:
                </h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '12px', 
                    border: `2px solid ${selectedOutcome === 'success' ? '#28a745' : '#e9ecef'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: selectedOutcome === 'success' ? '#f8fff9' : 'transparent'
                  }}>
                    <input
                      type="radio"
                      name="testOutcome"
                      value="success"
                      checked={selectedOutcome === 'success'}
                      onChange={(e) => setSelectedOutcome(e.target.value)}
                      style={{ marginRight: '10px' }}
                    />
                    <FiCheck style={{ color: '#28a745', marginRight: '8px' }} />
                    Successful Payment
                  </label>
                  
                  <label style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '12px', 
                    border: `2px solid ${selectedOutcome === 'error' ? '#dc3545' : '#e9ecef'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: selectedOutcome === 'error' ? '#fff5f5' : 'transparent'
                  }}>
                    <input
                      type="radio"
                      name="testOutcome"
                      value="error"
                      checked={selectedOutcome === 'error'}
                      onChange={(e) => setSelectedOutcome(e.target.value)}
                      style={{ marginRight: '10px' }}
                    />
                    <FiAlertCircle style={{ color: '#dc3545', marginRight: '8px' }} />
                    Payment Failed
                  </label>
                  
                  <label style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    padding: '12px', 
                    border: `2px solid ${selectedOutcome === 'cancel' ? '#6c757d' : '#e9ecef'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    backgroundColor: selectedOutcome === 'cancel' ? '#f8f9fa' : 'transparent'
                  }}>
                    <input
                      type="radio"
                      name="testOutcome"
                      value="cancel"
                      checked={selectedOutcome === 'cancel'}
                      onChange={(e) => setSelectedOutcome(e.target.value)}
                      style={{ marginRight: '10px' }}
                    />
                    <FiX style={{ color: '#6c757d', marginRight: '8px' }} />
                    User Cancellation
                  </label>
                </div>
              </div>

              <button
                onClick={handleTestPayment}
                style={{
                  backgroundColor: BRAND_ACCENT,
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  margin: '0 auto'
                }}
              >
                <FiCreditCard />
                Simulate Payment
              </button>
            </div>
          )}

          {testPaymentStep === 'processing' && (
            <div>
              <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
              <h4>Processing Test Payment...</h4>
              <p style={{ color: '#6c757d' }}>
                Simulating {selectedOutcome} outcome
              </p>
            </div>
          )}

          {testPaymentStep === 'success' && (
            <div>
              <div style={{ fontSize: '48px', color: '#28a745', marginBottom: '20px' }}>✅</div>
              <h4 style={{ color: '#28a745' }}>Test Payment Successful!</h4>
              <p style={{ color: '#6c757d' }}>
                Donation will be marked as completed
              </p>
            </div>
          )}

          {testPaymentStep === 'error' && (
            <div>
              <div style={{ fontSize: '48px', color: '#dc3545', marginBottom: '20px' }}>❌</div>
              <h4 style={{ color: '#dc3545' }}>Test Payment Failed</h4>
              <p style={{ color: '#6c757d' }}>
                Simulated payment failure
              </p>
            </div>
          )}
        </div>

        <div className="nedarim-payment-footer">
          <div className="payment-info">
            <p><strong>Campaign:</strong> {campaignData?.name}</p>
            <p><strong>Amount:</strong> {getCurrencySymbol(donationData?.currency || 'ILS')}{donationData?.amount}</p>
            {!donationData?.isAnonymous && (
              <p><strong>Donor:</strong> {donationData?.donorName}</p>
            )}
            <p style={{ fontSize: '0.8rem', color: '#dc3545', fontWeight: 'bold' }}>
              🧪 TEST MODE - No real transaction
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default NedarimTestMode;