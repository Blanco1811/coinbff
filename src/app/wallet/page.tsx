'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Header, Footer } from '@/components';
import Web3WalletIntegration from './components/Web3WalletIntegration';
import './WalletPage.css';

const WalletPage: React.FC = () => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="app-container">
      <Header />
      <div className="wallet-container">
        {isLoading && (
          <div className="wallet-loading">
            <div className="loading-spinner"></div>
          </div>
        )}
        
        <motion.div 
          className="wallet-iframe-container"
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoading ? 0 : 1 }}
          transition={{ duration: 0.3 }}
        >
          <iframe
            src="https://wallet.coinbff.com/"
            title="CoinBFF Wallet"
            className="wallet-iframe"
            onLoad={() => setIsLoading(false)}
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
          />
        </motion.div>
        
        <Web3WalletIntegration />
      </div>
      <Footer />
    </div>
  );
};

export default WalletPage;
