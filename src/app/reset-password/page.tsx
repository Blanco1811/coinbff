'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiLock, FiCheckCircle, FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import './ResetPasswordPage.css';

const ResetPasswordContent: React.FC = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const tokenParam = searchParams?.get('token');
    if (!tokenParam) {
      setStatus('error');
      setMessage('Invalid or missing reset token. Please request a new password reset.');
    } else {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when field is edited
    if (formErrors[name]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.password) {
      errors.password = t('resetPassword.errors.passwordRequired', 'Password is required');
    } else if (formData.password.length < 8) {
      errors.password = t('resetPassword.errors.passwordTooShort', 'Password must be at least 8 characters long');
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = t('resetPassword.errors.confirmPasswordRequired', 'Please confirm your password');
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = t('resetPassword.errors.passwordMismatch', 'Passwords do not match');
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !token) {
      return;
    }
    
    setIsSubmitting(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          token, 
          password: formData.password 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(data.message);
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push('/');
        }, 3000);
      } else {
        setStatus('error');
        setMessage(data.error || 'An error occurred while resetting your password');
      }
    } catch (error) {
      setStatus('error');
      setMessage('An unexpected error occurred. Please try again.');
      console.error('Reset password error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderContent = () => {
    if (status === 'success') {
      return (
        <motion.div 
          className="success-container"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <FiCheckCircle className="success-icon" />
          <h2>{t('resetPassword.successTitle', 'Password Reset Successful')}</h2>
          <p>{message}</p>
          <p>{t('resetPassword.redirecting', 'You will be redirected to the login page in 3 seconds...')}</p>
        </motion.div>
      );
    }

    if (status === 'error') {
      return (
        <motion.div 
          className="error-container"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <FiAlertCircle className="error-icon" />
          <h2>{t('resetPassword.errorTitle', 'Reset Failed')}</h2>
          <p>{message}</p>
          <button 
            className="back-button"
            onClick={() => router.push('/')}
          >
            {t('resetPassword.backToHome', 'Back to Home')}
          </button>
        </motion.div>
      );
    }

    return (
      <motion.div 
        className="reset-form-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2>{t('resetPassword.title', 'Reset Your Password')}</h2>
        <p>{t('resetPassword.subtitle', 'Enter your new password below.')}</p>
        
        <form onSubmit={handleSubmit} className="reset-form">
          <div className="form-group">
            <label htmlFor="password">
              <FiLock className="input-icon" />
              {t('resetPassword.newPassword', 'New Password')}
            </label>
            <div className="password-input-container">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={t('resetPassword.passwordPlaceholder', 'Enter your new password')}
                className={formErrors.password ? 'error' : ''}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {formErrors.password && <div className="error-message">{formErrors.password}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">
              <FiLock className="input-icon" />
              {t('resetPassword.confirmPassword', 'Confirm Password')}
            </label>
            <div className="password-input-container">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder={t('resetPassword.confirmPasswordPlaceholder', 'Confirm your new password')}
                className={formErrors.confirmPassword ? 'error' : ''}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {formErrors.confirmPassword && <div className="error-message">{formErrors.confirmPassword}</div>}
          </div>

          <button 
            type="submit" 
            className="reset-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? t('resetPassword.resetting', 'Resetting...') : t('resetPassword.resetButton', 'Reset Password')}
          </button>
        </form>
      </motion.div>
    );
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-container">
        <motion.div 
          className="logo"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="logo-coin">{t('common.coin', 'Coin')}</span>
          <span className="logo-bff">{t('common.bff', 'BFF')}</span>
        </motion.div>
        
        {renderContent()}
      </div>
    </div>
  );
};

const ResetPasswordPage: React.FC = () => {
  return (
    <Suspense fallback={
      <div className="reset-password-page">
        <div className="reset-password-container">
          <motion.div 
            className="logo"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="logo-coin">Coin</span>
            <span className="logo-bff">BFF</span>
          </motion.div>
          <div className="reset-form-container">
            <h2>Loading...</h2>
            <p>Please wait while we prepare the password reset form.</p>
          </div>
        </div>
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
};

export default ResetPasswordPage;