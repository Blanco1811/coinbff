'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header/Header';
import CampaignList from '../CampaignList/CampaignList';
import './CampaignManagementContent.css';

const CampaignManagementContent: React.FC = () => {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, authLoading, router]);

  // Show loading state while checking authentication
  if (authLoading || !isAuthenticated) {
    return (
      <div className="campaign-management-loading">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  return (
    <div className="campaign-management-page">
      <Header />
      <div className="campaign-management-content">
        <CampaignList />
      </div>
    </div>
  );
};

export default CampaignManagementContent;
