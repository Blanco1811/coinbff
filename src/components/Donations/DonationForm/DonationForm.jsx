'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCreditCard, FiUser, FiMail, FiMessageSquare, FiCheck, FiX } from 'react-icons/fi';
import NedarimPayment from '../NedarimPayment/NedarimPayment';
import './DonationForm.css';

const BRAND = {
  accent: 'var(--brand-accent)',
  ink: 'var(--brand-ink)',
};

const DonationForm = ({ campaignId, campaignData, campaignCurrency = 'ILS', allowAnonymous, allowMessages, paymentUrl, onDonationComplete, selectedReward }) => {
  const [formData, setFormData] = useState({
    amount: '',
    donorName: '',
    donorEmail: '',
    message: '',
    isAnonymous: false
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showNedarimPayment, setShowNedarimPayment] = useState(false);
  const [currentDonation, setCurrentDonation] = useState(null);

  // Update amount when reward is selected
  useEffect(() => {
    if (selectedReward) {
      setFormData(prev => ({
        ...prev,
        amount: selectedReward.amount
      }));
    }
  }, [selectedReward]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: null
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    const amountNum = Number(formData.amount);
    if (!formData.amount || isNaN(amountNum) || amountNum < 0.01) {
      newErrors.amount = `Please enter an amount of at least ${getCurrencySymbol(campaignCurrency)}0.01`;
    }
    
    if (!formData.isAnonymous) {
      if (!formData.donorName.trim()) {
        newErrors.donorName = 'Please enter your name';
      }
      
      if (!formData.donorEmail.trim()) {
        newErrors.donorEmail = 'Please enter your email';
      } else if (!/\S+@\S+\.\S+/.test(formData.donorEmail)) {
        newErrors.donorEmail = 'Please enter a valid email address';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Save donation data to database (as pending)
      const donationData = {
        campaignId,
        amount: parseFloat(formData.amount),
        donorName: formData.isAnonymous ? null : formData.donorName,
        donorEmail: formData.isAnonymous ? null : formData.donorEmail,
        message: formData.message || null,
        isAnonymous: formData.isAnonymous,
        paymentStatus: 'pending',
        currency: campaignCurrency,
        selectedRewardId: selectedReward?.id || null
      };

      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(donationData),
      });

      if (!response.ok) {
        throw new Error('Failed to process donation');
      }

      const donation = await response.json();
      
      // Open Nedarim payment modal
      setCurrentDonation({
        ...donation,
        ...donationData
      });
      setShowNedarimPayment(true);
      
    } catch (error) {
      console.error('Error submitting donation:', error);
      setErrors({
        submit: error.message || 'There was an error processing your donation. Please try again.'
      });
      setIsSubmitting(false);
    }
  };

  const handleNedarimSuccess = async (paymentResult) => {
    console.log('Nedarim payment successful:', paymentResult);

    try {
      const isTestMode = process.env.NEXT_PUBLIC_NEDARIM_TEST_MODE === 'true';

      // If test mode, mark completed immediately
      if (isTestMode) {
        const updateResponse = await fetch(`/api/donations/${currentDonation.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentStatus: 'completed',
            transactionId: paymentResult.TransactionId || paymentResult.transactionId,
            paymentMethod: 'nedarim_test',
            paymentReference: paymentResult.Reference || paymentResult.reference
          })
        });
        if (!updateResponse.ok) throw new Error('Failed to update donation status (test mode)');
      }

      // Poll donation status; if callback is delayed, fall back to a client-side update
      const maxAttempts = 20; // ~20s total
      const fallbackAfter = 5; // try manual update after ~5s if still pending
      const delayMs = 1000;
      let updatedDonation = null;

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const res = await fetch(`/api/donations/${currentDonation.id}`, { method: 'GET' });
        if (res.ok) {
          updatedDonation = await res.json();
          if (updatedDonation.paymentStatus === 'completed') break;
        }

        // Fallback: if not completed after a few attempts and not in test mode, try to set completed
        if (!isTestMode && attempt === fallbackAfter) {
          try {
            const patch = await fetch(`/api/donations/${currentDonation.id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                paymentStatus: 'completed',
                transactionId: paymentResult.TransactionId || paymentResult.transactionId,
                paymentMethod: 'nedarim',
                paymentReference: paymentResult.Reference || paymentResult.reference
              })
            });
            if (patch.ok) {
              const afterPatch = await patch.json();
              if (afterPatch.paymentStatus === 'completed') {
                updatedDonation = afterPatch;
                break;
              }
            }
          } catch (e) {
            console.warn('Fallback update failed:', e);
          }
        }

        await new Promise((r) => setTimeout(r, delayMs));
      }

      if (updatedDonation && updatedDonation.paymentStatus === 'completed') {
        setShowNedarimPayment(false);
        setCurrentDonation(null);
        setIsSubmitting(false);
        setIsSuccess(true);
        if (onDonationComplete) onDonationComplete();
        setTimeout(() => {
          setFormData({ amount: '', donorName: '', donorEmail: '', message: '', isAnonymous: false });
          setIsSuccess(false);
        }, 3000);
      } else {
        throw new Error('Donation was not marked as completed');
      }
    } catch (error) {
      console.error('Error confirming payment:', error);
      setErrors({
        submit: error.message || 'Payment completed but confirmation failed. Please contact support if needed.'
      });
    }
  };

  const handleNedarimError = (error) => {
    console.error('Nedarim payment error:', error);
    // Keep the payment modal open so the user can resolve
    // issues like reCAPTCHA inside the iframe
    setIsSubmitting(false);
    setErrors({
      submit: error.message || 'Payment failed. Please complete the steps in the payment window and try again.'
    });
  };

  const handleNedarimClose = () => {
    setShowNedarimPayment(false);
    setCurrentDonation(null);
    setIsSubmitting(false);
  };

  // Get currency symbol
  const getCurrencySymbol = (currency) => {
    const symbols = {
      'ILS': '₪',
      'USD': '$',
      'EUR': '€'
    };
    return symbols[currency] || currency;
  };

  // Predefined donation amounts
  const donationAmounts = [10, 50, 100, 250, 500];

  return (
    <div className="donation-form-container" style={{ borderColor: BRAND.accent }}>
      <h3 style={{ color: BRAND.accent }}>Make a Donation</h3>

      {selectedReward && (
        <div className="selected-reward-banner" style={{ backgroundColor: 'rgba(46,167,255,0.08)' }}>
          <p style={{ color: BRAND.accent }}>
            🎁 Selected Reward: <strong>{selectedReward.title}</strong> ({getCurrencySymbol(campaignCurrency)}{selectedReward.amount})
          </p>
        </div>
      )}
      
      {isSuccess ? (
        <div className="donation-success">
          <div className="success-icon">
            <FiCheck />
          </div>
          <h4>Thank You!</h4>
          <p>Your donation has been processed successfully.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="donation-form">
          <div className="form-group">
            <label htmlFor="amount">
              <FiCreditCard /> Donation Amount ({getCurrencySymbol(campaignCurrency)})*
            </label>

            {/* Only show amount presets if no reward is selected */}
            {!selectedReward && (
              <div className="amount-presets">
                {donationAmounts.map(amount => (
                  <button
                    key={amount}
                    type="button"
                    className={`amount-preset ${Number(formData.amount) === amount ? 'active' : ''}`}
                    onClick={() => setFormData({ ...formData, amount: amount.toString() })}
                    style={{
                      backgroundColor: Number(formData.amount) === amount
                        ? BRAND.accent
                        : 'transparent',
                      borderColor: BRAND.accent,
                      color: Number(formData.amount) === amount
                        ? 'white'
                        : BRAND.accent
                    }}
                  >
                    {getCurrencySymbol(campaignCurrency)}{amount}
                  </button>
                ))}
              </div>
            )}

            <input
              type="number"
              id="amount"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder={selectedReward ? "Amount set by selected reward" : "Other amount"}
              min="0.01"
              step="0.01"
              className={errors.amount ? 'error' : ''}
              readOnly={!!selectedReward}
              style={{
                backgroundColor: selectedReward ? '#f8fafc' : 'white',
                cursor: selectedReward ? 'not-allowed' : 'text'
              }}
            />
            {errors.amount && <div className="error-message">{errors.amount}</div>}
          </div>
          
          {allowAnonymous && (
            <div className="form-group checkbox-group">
              <input
                type="checkbox"
                id="isAnonymous"
                name="isAnonymous"
                checked={formData.isAnonymous}
                onChange={handleChange}
              />
              <label htmlFor="isAnonymous">
                <FiCheck /> Make this donation anonymous
              </label>
            </div>
          )}
          
          {!formData.isAnonymous && (
            <>
              <div className="form-group">
                <label htmlFor="donorName">
                  <FiUser /> Your Name*
                </label>
                <input
                  type="text"
                  id="donorName"
                  name="donorName"
                  value={formData.donorName}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className={errors.donorName ? 'error' : ''}
                />
                {errors.donorName && <div className="error-message">{errors.donorName}</div>}
              </div>
              
              <div className="form-group">
                <label htmlFor="donorEmail">
                  <FiMail /> Your Email*
                </label>
                <input
                  type="email"
                  id="donorEmail"
                  name="donorEmail"
                  value={formData.donorEmail}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className={errors.donorEmail ? 'error' : ''}
                />
                {errors.donorEmail && <div className="error-message">{errors.donorEmail}</div>}
              </div>
            </>
          )}
          
          {allowMessages && (
            <div className="form-group">
              <label htmlFor="message">
                <FiMessageSquare /> Leave a Message (Optional)
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Your message of support"
                rows={3}
                className={errors.message ? 'error' : ''}
              />
              {errors.message && <div className="error-message">{errors.message}</div>}
            </div>
          )}
          
          {errors.submit && <div className="error-message submit-error">{errors.submit}</div>}
          
          <motion.button
            type="submit"
            className="submit-button"
            disabled={isSubmitting}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{ backgroundColor: BRAND.ink }}
          >
            {isSubmitting ? 'Processing...' : 'Complete Donation'}
          </motion.button>
        </form>
      )}
      
      {/* Nedarim Payment Modal */}
      <NedarimPayment
        donationData={currentDonation}
        campaignData={campaignData}
        isOpen={showNedarimPayment}
        onClose={handleNedarimClose}
        onSuccess={handleNedarimSuccess}
        onError={handleNedarimError}
      />
    </div>
  );
};

export default DonationForm;
