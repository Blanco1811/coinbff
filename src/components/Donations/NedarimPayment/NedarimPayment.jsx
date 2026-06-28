'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FiX, FiLoader } from 'react-icons/fi';
import NedarimTestMode from './NedarimTestMode';
import './NedarimPayment.css';

const BRAND_ACCENT = 'var(--brand-accent)';

const NedarimPayment = ({
  donationData,
  campaignData,
  isOpen,
  onClose,
  onSuccess,
  onError,
}) => {
  const iframeRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isReadyForTransaction, setIsReadyForTransaction] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasIframeLoaded, setHasIframeLoaded] = useState(false);
  const [transactionId, setTransactionId] = useState(null);
  const initializationRef = useRef(null);
  const processingTimeoutRef = useRef(null);

  // Check if we're in test mode
  const isTestMode = process.env.NEXT_PUBLIC_NEDARIM_TEST_MODE === 'true';

  // Get currency symbol
  const getCurrencySymbol = (currency) => {
    const symbols = {
      'ILS': '₪',
      'USD': '$',
      'EUR': '€'
    };
    return symbols[currency] || currency;
  };

  // Get currency code for Nedarim API
  const getCurrencyCode = (currency) => {
    const codes = {
      'ILS': '1',
      'USD': '2',
      'EUR': '3'
    };
    return codes[currency] || '1'; // Default to ILS
  };

  const getMosadId = () => {
    const raw = campaignData?.mosadID;
    if (raw !== undefined && raw !== null) {
      const value = String(raw).trim();
      if (value) {
        return value;
      }
    }
    return '';
  };

  const getApiKey = () => {
    const raw = campaignData?.apiValid;
    if (raw !== undefined && raw !== null) {
      const value = String(raw).trim();
      if (value) {
        return value;
      }
    }
    return '';
  };

  useEffect(() => {
    if (!isOpen) {
      setIsReadyForTransaction(false);
      setIsProcessing(false);
      setIsLoading(true);
      setError(null);
      setTransactionId(null);
      setHasIframeLoaded(false);
      initializationRef.current = null;
      if (processingTimeoutRef.current) {
        clearTimeout(processingTimeoutRef.current);
        processingTimeoutRef.current = null;
      }
    } else {
      // Generate unique transaction ID when modal opens
      const uniqueId = `${donationData?.id || 'donation'}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setTransactionId(uniqueId);
      initializationRef.current = null;
    }
  }, [isOpen, donationData?.id]);

  useEffect(() => {
    if (!isOpen || !donationData || !campaignData || !hasIframeLoaded || !transactionId) return;

    const sendPaymentData = () => {
      if (!iframeRef.current) {
        console.error('Iframe not ready');
        return;
      }

      if (initializationRef.current === transactionId) {
        return;
      }

      // Check if we have valid credentials
      const mosadId = getMosadId();
      const apiKey = getApiKey();
      const credentialsSource = mosadId && apiKey ? 'campaign' : 'missing';

      console.log('Credentials being used:');
      console.log('Mosad ID:', mosadId || 'NOT SET');
      console.log('API Key:', apiKey ? apiKey.substring(0, 3) + '...' : 'NOT SET');
      console.log('Credentials source:', credentialsSource);
      console.log('Test Mode:', process.env.NEXT_PUBLIC_NEDARIM_TEST_MODE);

      if (!mosadId || !apiKey) {
        setError('Missing Nedarim credentials. Please configure Mosad ID and ApiValid for this campaign in the dashboard.');
        setIsLoading(false);
        setIsReadyForTransaction(false);
        return;
      }

      // Prepare the payment data for Nedarim API - this should populate the form and show the button
      const nedarimData = {
        Mosad: mosadId,
        ApiValid: apiKey,
        Zeout: "", 
        FirstName: donationData.donorName ? donationData.donorName.split(' ')[0] : "",
        LastName: donationData.donorName ? donationData.donorName.split(' ').slice(1).join(' ') : "",
        Street: "", 
        City: "", 
        Phone: "", 
        Mail: donationData.donorEmail || "",
        PaymentType: "Ragil", 
        Amount: donationData.amount.toString(),
        Tashlumim: "1", 
        Day: "", 
        Currency: getCurrencyCode(donationData?.currency || 'ILS'), 
        Groupe: campaignData.name || "תרומה כללית",
        Comment: donationData.message || `תרומה לקמפיין: ${campaignData.name}`,
        // Use DB donation id so server callback can match
        Param1: donationData.id, 
        Param2: campaignData.id, 
        CallBack: `${window.location.origin}/api/nedarim/callback`,
        CallBackMailError: process.env.NEXT_PUBLIC_NEDARIM_ERROR_EMAIL || "errors@example.com"
      };

      console.log('📤 Sending payment data to populate iframe form:', nedarimData);

      // Send data to iframe to populate the form (this should show the payment button)
      try {
        iframeRef.current.contentWindow.postMessage(nedarimData, "*");
        initializationRef.current = transactionId;
        console.log('✅ Form data sent successfully to iframe');
        setIsLoading(false);
        // Fallback: if the iframe doesn't send a readiness signal, enable after short delay
        setTimeout(() => {
          if (!isReadyForTransaction) {
            console.log('⏱️ Enabling Pay button via fallback readiness');
            setIsReadyForTransaction(true);
          }
        }, 1500);
      } catch (err) {
        console.error('Error sending form data:', err);
        setError('Failed to initialize payment. Please try again.');
        setIsLoading(false);
      }
    };

    // Wait for iframe to load before sending data
    const timer = setTimeout(sendPaymentData, 2000); // Increased timeout for production

    return () => clearTimeout(timer);
  }, [
    isOpen,
    hasIframeLoaded,
    transactionId,
    donationData?.id,
    donationData?.donorName,
    donationData?.donorEmail,
    donationData?.message,
    donationData?.amount,
    campaignData?.id,
    campaignData?.name
  ]);

  useEffect(() => {
    // Listen for messages from the Nedarim iframe
    const handleMessage = (event) => {
      if (event.origin !== "https://www.matara.pro") return;

      console.log("Message from Nedarim iframe:", event.data);
      
      try {
        const response = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        // Handle iframe height adjustment
        if (response.Name === 'Height') {
          console.log('Adjusting iframe height to:', response.Value);
          if (iframeRef.current) {
            iframeRef.current.style.height = response.Value + 'px';
          }
          // Treat height event as a signal the iframe is responsive; enable if not already
          if (!isReadyForTransaction) {
            setIsReadyForTransaction(true);
          }
          return;
        }

        // Handle iframe ready for transaction processing
        if (response.Name === 'ReadyForTransaction' || response.action === 'process_payment') {
          console.log('🚀 Iframe ready for transaction processing');
          setIsReadyForTransaction(true);
          // If we were waiting, allow user to try again (e.g., after CAPTCHA)
          if (processingTimeoutRef.current) {
            clearTimeout(processingTimeoutRef.current);
            processingTimeoutRef.current = null;
          }
          setIsProcessing(false);
          return;
        }

        // Handle transaction response
        if (response.Name === 'TransactionResponse') {
          const transactionResult = response.Value || response;
          console.log('Transaction response received:', transactionResult);

          const status = (transactionResult.Status || '').toString().toLowerCase();
          const isOk = status === 'ok' || status === 'success' || status === 'true' || status === '1';
          const isError = status === 'error' || status === 'false' || status === '0';

          if (isError) {
            if (processingTimeoutRef.current) {
              clearTimeout(processingTimeoutRef.current);
              processingTimeoutRef.current = null;
            }
            setIsProcessing(false);
            onError({
              message: transactionResult.Message || transactionResult.Error || 'Payment failed',
              nedarimResponse: transactionResult
            });
          } else if (isOk) {
            if (processingTimeoutRef.current) {
              clearTimeout(processingTimeoutRef.current);
              processingTimeoutRef.current = null;
            }
            setIsProcessing(false);
            onSuccess({
              transactionId: transactionResult.TransactionId || transactionResult.Shovar || transactionResult.Reference,
              reference: transactionResult.Reference || transactionResult.Shovar,
              amount: transactionResult.Amount,
              nedarimResponse: transactionResult
            });
          } else {
            // Unknown status, but stop spinner to avoid lock-up and surface raw data
            if (processingTimeoutRef.current) {
              clearTimeout(processingTimeoutRef.current);
              processingTimeoutRef.current = null;
            }
            setIsProcessing(false);
            onError({
              message: transactionResult.Message || 'Unknown payment status',
              nedarimResponse: transactionResult
            });
          }
          return;
        }
        
        // Handle payment responses (alternate schema)
        if (response.status === 'success' || response.Success === true || (response.Status && response.Status.toString().toLowerCase() === 'ok')) {
          if (processingTimeoutRef.current) {
            clearTimeout(processingTimeoutRef.current);
            processingTimeoutRef.current = null;
          }
          setIsProcessing(false);
          onSuccess({
            transactionId: response.TransactionId || response.transaction_id || response.Shovar,
            reference: response.Reference || response.reference || response.Shovar,
            amount: response.Amount || response.amount,
            nedarimResponse: response
          });
        } else if (response.status === 'error' || response.Error || (response.Status && response.Status.toString().toLowerCase() === 'error')) {
          if (processingTimeoutRef.current) {
            clearTimeout(processingTimeoutRef.current);
            processingTimeoutRef.current = null;
          }
          setIsProcessing(false);
          onError({
            message: response.message || response.Error || 'Payment failed',
            nedarimResponse: response
          });
        } else if (response.status === 'cancel') {
          if (processingTimeoutRef.current) {
            clearTimeout(processingTimeoutRef.current);
            processingTimeoutRef.current = null;
          }
          setIsProcessing(false);
          onClose();
        }
      } catch (err) {
        console.error('Error parsing Nedarim response:', err);
        // Don't treat all parsing errors as payment errors
        console.log('Raw message data:', event.data);
      }
    };

    window.addEventListener("message", handleMessage);
    
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [onSuccess, onError, onClose]);

  if (!isOpen) return null;

  // Use test mode component if enabled
  if (isTestMode) {
    return (
      <NedarimTestMode
        donationData={donationData}
        campaignData={campaignData}
        isOpen={isOpen}
        onClose={onClose}
        onSuccess={onSuccess}
        onError={onError}
      />
    );
  }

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
      >
        <div className="nedarim-payment-header">
          <h3 style={{ color: BRAND_ACCENT }}>
            Complete Your Donation - {getCurrencySymbol(donationData?.currency || 'ILS')}{donationData?.amount}
          </h3>
          <button 
            className="close-button" 
            onClick={onClose}
            aria-label="Close payment"
          >
            <FiX />
          </button>
        </div>

        <div className="nedarim-payment-content">
          {isLoading && (
            <div className="nedarim-loading">
              <FiLoader className="spinner" />
              <p>Initializing secure payment...</p>
            </div>
          )}

          {error && (
            <div className="nedarim-error">
              <h4>Payment Error</h4>
              <p>{error}</p>
              <button 
                onClick={onClose}
                style={{ backgroundColor: BRAND_ACCENT }}
              >
                Close
              </button>
            </div>
          )}

          <iframe
            ref={iframeRef}
            src="https://www.matara.pro/nedarimplus/iframe/"
            title="Nedarim Payment"
            className="nedarim-iframe"
            style={{ display: isLoading ? 'none' : 'block' }}
          onLoad={() => {
            console.log('Nedarim iframe loaded successfully');
            // Iframe loaded, data will be sent via useEffect timer
            setHasIframeLoaded(true);
            setIsLoading(false);
            // Fallback readiness after load
            setTimeout(() => {
              if (!isReadyForTransaction) {
                setIsReadyForTransaction(true);
              }
            }, 800);
          }}
        />
        </div>

        <div className="nedarim-payment-footer">
          <div className="payment-info">
            <p><strong>Campaign:</strong> {campaignData?.name}</p>
            <p><strong>Amount:</strong> {getCurrencySymbol(donationData?.currency || 'ILS')}{donationData?.amount}</p>
            {!donationData?.isAnonymous && (
              <p><strong>Donor:</strong> {donationData?.donorName}</p>
            )}
          </div>
          <div className="payment-actions">
            <button
              className="pay-button"
              onClick={() => {
                if (!iframeRef.current || !donationData || !campaignData) return;
                setIsProcessing(true);
                if (processingTimeoutRef.current) {
                  clearTimeout(processingTimeoutRef.current);
                }
                // Safety: if nothing comes back, re-enable after 20s to avoid lock-up
                processingTimeoutRef.current = setTimeout(() => {
                  setIsProcessing(false);
                }, 20000);
                try {
                  const nedarimData = {
                    Mosad: getMosadId(),
                    ApiValid: getApiKey(),
                    Zeout: "",
                    FirstName: donationData.donorName ? donationData.donorName.split(' ')[0] : "",
                    LastName: donationData.donorName ? donationData.donorName.split(' ').slice(1).join(' ') : "",
                    Street: "",
                    City: "",
                    Phone: "",
                    Mail: donationData.donorEmail || "",
                    PaymentType: "Ragil",
                    Amount: donationData.amount.toString(),
                    Tashlumim: "1",
                    Day: "",
                    Currency: getCurrencyCode(donationData?.currency || 'ILS'),
                    Groupe: campaignData.name || "תרומה כללית",
                    Comment: donationData.message || `תרומה לקמפיין: ${campaignData.name}`,
                    // Use DB donation id so server callback can match
                    Param1: donationData.id,
                    Param2: campaignData.id,
                    CallBack: `${window.location.origin}/api/nedarim/callback`,
                    CallBackMailError: process.env.NEXT_PUBLIC_NEDARIM_ERROR_EMAIL || "errors@example.com"
                  };

                  const transactionMessage = {
                    Name: 'FinishTransaction2',
                    Value: nedarimData
                  };

                  iframeRef.current.contentWindow.postMessage(transactionMessage, '*');
                  console.log('💳 Pay button clicked: sent transaction to iframe');
                } catch (err) {
                  console.error('Error sending transaction data:', err);
                  setIsProcessing(false);
                }
              }}
              style={{ backgroundColor: BRAND_ACCENT }}
              disabled={!isReadyForTransaction || isLoading || isProcessing || !!error}
              aria-disabled={!isReadyForTransaction || isLoading || isProcessing || !!error}
            >
              {isProcessing ? 'Processing…' : (isReadyForTransaction ? 'Pay Now' : 'Preparing Payment…')}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default NedarimPayment;

