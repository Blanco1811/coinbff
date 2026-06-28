import React from 'react';
// Import the hook as a dynamic import to avoid TypeScript errors
import './BFFWallets.css';
import { useAuth } from '../../contexts/AuthContext';

// Import the hook function directly
// @ts-ignore - Ignore TypeScript errors for the JavaScript import
import useBFFWallets from './useBFFWallets.ts';

// Define wallet type
interface Wallet {
  id: number | string;
  user_id?: number;
  name: string;
  wallet_address: string;
  created_at: string;
  is_bff: number;
  isPinned?: boolean;
}

// Define the hook return type
interface BFFWalletsHook {
  wallets: Wallet[];
  isLoading: boolean;
  error: string | null;
  currentPage: number;
  totalPages: number;
  handlePageChange: (page: number) => void;
  truncateAddress: (address: string) => string;
}

const BFFWallets: React.FC = () => {
  // Get auth context
  const auth = useAuth();
  
  const { 
    wallets, 
    isLoading, 
    error, 
    currentPage, 
    totalPages, 
    handlePageChange,
    truncateAddress
  // Use type assertion to tell TypeScript what the hook returns
  } = useBFFWallets(auth) as unknown as BFFWalletsHook;

  if (isLoading) {
    return (
      <div className="bff-wallets-container">
        <div className="bff-wallets-loading">
          <div className="loading-spinner"></div>
          <p>Loading wallets...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bff-wallets-container">
        <div className="bff-wallets-error">
          <p>Error loading wallets: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bff-wallets-container">
      <h1 className="bff-wallets-title">BFF Wallets</h1>
      <div className="bff-wallets-description">
        <p>Below is a list of wallets that contain or have contained BFF tokens.</p>
      </div>
      
      <div className="bff-wallets-grid">
        <div className="bff-wallets-header">
          <div className="wallet-name">Name</div>
          <div className="wallet-address">Address</div>
          <div className="wallet-actions">Actions</div>
        </div>
        
        {wallets.map((wallet: Wallet) => (
          <div key={wallet.id} className="bff-wallet-row">
            <div className="wallet-name">{wallet.name}</div>
            <div className="wallet-address">{truncateAddress(wallet.wallet_address)}</div>
            <div className="wallet-actions">
              <a 
                href={`https://etherscan.io/address/${wallet.wallet_address}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="wallet-action-button"
              >
                View on Etherscan
              </a>
            </div>
          </div>
        ))}
      </div>
      
      {totalPages > 1 && (
        <div className="bff-wallets-pagination">
          <button 
            onClick={() => handlePageChange(currentPage - 1)} 
            disabled={currentPage === 1}
            className="pagination-button"
          >
            Previous
          </button>
          
          <div className="pagination-info">
            Page {currentPage} of {totalPages}
          </div>
          
          <button 
            onClick={() => handlePageChange(currentPage + 1)} 
            disabled={currentPage === totalPages}
            className="pagination-button"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default BFFWallets;
