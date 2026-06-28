import React from 'react';
import { NextPage } from 'next';
import dynamic from 'next/dynamic';
import './styles.css';

// Dynamically import the entire content component with no SSR to prevent hydration issues
// Use a relative path import to avoid potential path resolution issues
const CampaignManagementWithAuth = dynamic(
  () => import('../../../components/Campaigns/CampaignManagement/CampaignManagementWithAuth'),
  { ssr: false, loading: () => <div className="campaign-management-container">
    <div className="campaign-management-loading">
      <div className="loading-spinner"></div>
      <p></p>
    </div>
  </div> }
);

const CampaignManagementPage: NextPage = () => {
  // Render the dynamically imported component
  // This ensures consistent rendering between server and client
  return <CampaignManagementWithAuth />; 

};

export default CampaignManagementPage;
