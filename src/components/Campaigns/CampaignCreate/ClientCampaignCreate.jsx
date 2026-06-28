'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { AuthProvider } from '@/contexts/AuthContext';
import Header from '@/components/Header/Header';
import CampaignForm from '../CampaignForm/CampaignForm';
import { useClientCampaignCreate } from './useClientCampaignCreate';
import { useTranslation } from 'react-i18next';
import './ClientCampaignCreate.css';

const ClientCampaignCreateWithoutAuth = () => {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading, redirectToHome } = useClientCampaignCreate();

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      redirectToHome();
    }
  }, [isAuthenticated, isLoading, redirectToHome]);

  // Show loading state while checking authentication
  if (isLoading || !isAuthenticated) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  return <CampaignForm />;
};

// Wrap the component with AuthProvider
const ClientCampaignCreate = () => {
  return (
    <AuthProvider>
      <div className="campaign-page-container">
        <Header />
        <div className="campaign-page-content">
          <ClientCampaignCreateWithoutAuth />
        </div>
      </div>
    </AuthProvider>
  );
};

export default ClientCampaignCreate;
