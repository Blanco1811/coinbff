'use client';

import React from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import CampaignManagementContent from './CampaignManagementContent';
import useCampaignManagementWithAuth from './useCampaignManagementWithAuth';
import './CampaignManagementWithAuth.css';

const CampaignManagementWithAuth: React.FC = () => {
  // Use the custom hook for any component logic
  const { isReady } = useCampaignManagementWithAuth();

  return (
    <div className="campaign-management-container">
      {isReady ? (
        <AuthProvider>
          <CampaignManagementContent />
        </AuthProvider>
      ) : (
        <div className="campaign-management-loading">
          <div className="loading-spinner"></div>
          {/* Empty paragraph to avoid hydration mismatch */}
          <p></p>
        </div>
      )}
    </div>
  );
};

export default CampaignManagementWithAuth;
