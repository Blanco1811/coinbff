'use client';

import React from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import Header from '@/components/Header/Header';
import CampaignForm from '../CampaignForm/CampaignForm';
import { useClientCampaignEdit } from './useClientCampaignEdit';
import './ClientCampaignEdit.css';

const ClientCampaignEditWithoutAuth = ({ campaignId }) => {
  const { isAuthenticated, isLoading, redirectToHome } = useClientCampaignEdit();

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      redirectToHome();
    }
  }, [isAuthenticated, isLoading, redirectToHome]);

  // Show loading state while checking authentication
  if (isLoading || !isAuthenticated) {
    return (
      <div className="campaign-edit-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return <CampaignForm campaignId={campaignId} />;
};

// Wrap the component with AuthProvider
const ClientCampaignEdit = ({ campaignId }) => {
  return (
    <AuthProvider>
      <div className="campaign-page-container">
        <Header />
        <div className="campaign-page-content">
          <ClientCampaignEditWithoutAuth campaignId={campaignId} />
        </div>
      </div>
    </AuthProvider>
  );
};

export default ClientCampaignEdit;
