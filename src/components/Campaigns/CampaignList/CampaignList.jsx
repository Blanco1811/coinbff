'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiPlus, FiEdit2, FiTrash2, FiCheckCircle, FiAlertCircle, FiExternalLink, FiTool } from 'react-icons/fi';
import Link from 'next/link';
import { useCampaignList } from './useCampaignList';
import './CampaignList.css';

const CampaignList = () => {
  const { t } = useTranslation();
  const { 
    campaigns,
    loading,
    error,
    handleCreateCampaign,
    handleEditCampaign,
    handleDeleteCampaign,
    confirmDelete,
    setConfirmDelete
  } = useCampaignList();

  // Add debugging logs - moved before any conditional returns
  React.useEffect(() => {
    console.log('CampaignList - Campaigns data:', campaigns);
    if (campaigns) {
      campaigns.forEach(campaign => {
        console.log(`Campaign ${campaign.name} - ID: ${campaign.id}`);
      });
    }
  }, [campaigns]);

  // Handle opening tools app with SSO
  const handleOpenTools = React.useCallback(async () => {
    try {
      // Get SSO link from API
      const response = await fetch('/api/sso-link');
      const data = await response.json();

      if (data.success && data.ssoLink) {
        window.open(data.ssoLink, '_blank');
      } else {
        // Fallback to regular link
        window.open(process.env.NEXT_PUBLIC_TOOLS_APP_URL || 'http://161.35.18.89:3001', '_blank');
      }
    } catch (error) {
      console.error('Error opening tools app:', error);
      // Fallback to regular link
      window.open(process.env.NEXT_PUBLIC_TOOLS_APP_URL || 'http://161.35.18.89:3001', '_blank');
    }
  }, []);

  // Empty state when no campaigns exist
  if (!loading && !error && campaigns?.length === 0) {
    return (
      <div className="campaign-list-container">
        <div className="campaign-list-header">
          <h1>{t('campaigns.myCampaigns', 'My Campaigns')}</h1>
          <motion.button
            className="create-campaign-button"
            onClick={handleCreateCampaign}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiPlus />
            <span>{t('campaigns.createNew', 'Create New')}</span>
          </motion.button>
        </div>
        
        <div className="empty-campaign-state">
          <div className="empty-icon">🎯</div>
          <h3>{t('campaigns.noCampaigns', 'No Campaigns Yet')}</h3>
          <p>{t('campaigns.createYourFirst', 'Create your first fundraising campaign to start collecting donations.')}</p>
          <motion.button
            className="create-first-campaign-button"
            onClick={handleCreateCampaign}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiPlus />
            <span>{t('campaigns.createFirstCampaign', 'Create Your First Campaign')}</span>
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="campaign-list-container">
      <div className="campaign-list-header">
        <h1>{t('campaigns.myCampaigns', 'My Campaigns')}</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <motion.button
            className="create-campaign-button"
            onClick={handleOpenTools}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{ backgroundColor: '#10b981' }}
          >
            <FiTool />
            <span>{t('campaigns.marketingTools', 'Marketing Tools')}</span>
          </motion.button>
          <motion.button
            className="create-campaign-button"
            onClick={handleCreateCampaign}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiPlus />
            <span>{t('campaigns.createNew', 'Create New')}</span>
          </motion.button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>{t('common.loading', 'Loading...')}</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="error-container">
          <FiAlertCircle className="error-icon" />
          <p>{t('common.error', 'Something went wrong')}: {error}</p>
        </div>
      )}

      {/* Campaign List */}
      {!loading && !error && campaigns?.length > 0 && (
        <div className="campaign-list">
          <div className="campaign-list-grid">
            {campaigns.map((campaign) => (
              <motion.div
                key={campaign.id}
                className="campaign-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div 
                  className="campaign-image" 
                  style={{ backgroundImage: `url(${campaign.mainImage})` }}
                >
                  <div className="campaign-status">
                    {campaign.status === 'active' && (
                      <span className="status-active">
                        <FiCheckCircle />
                        {t('campaigns.statusActive', 'Active')}
                      </span>
                    )}
                    {campaign.status === 'completed' && (
                      <span className="status-completed">
                        <FiCheckCircle />
                        {t('campaigns.statusCompleted', 'Completed')}
                      </span>
                    )}
                    {campaign.status === 'draft' && (
                      <span className="status-draft">
                        <FiAlertCircle />
                        {t('campaigns.statusDraft', 'Draft')}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="campaign-content">
                  <h3 className="campaign-name">{campaign.name}</h3>
                  <p className="campaign-description">{campaign.shortDescription}</p>
                  
                  <div className="campaign-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-bar-fill" 
                        style={{ 
                          width: `${Math.min(
                            (campaign.currentAmount / campaign.financialGoal) * 100, 
                            100
                          )}%` 
                        }}
                      ></div>
                    </div>
                    <div className="progress-stats">
                      <span>{Math.round((campaign.currentAmount / campaign.financialGoal) * 100)}%</span>
                      <span>{new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' }).format(campaign.currentAmount)} / {new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS' }).format(campaign.financialGoal)}</span>
                    </div>
                  </div>
                  
                  <div className="campaign-dates">
                    <span>
                      {t('campaigns.startDate', 'Start')}: {new Date(campaign.startDate).toLocaleDateString()}
                    </span>
                    <span>
                      {t('campaigns.endDate', 'End')}: {new Date(campaign.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="campaign-actions">
                    {/* Add logging to check campaign ID before creating link */}
                    {console.log(`Creating link for campaign: ${campaign.name}, ID: ${campaign.id}`)}
                    <Link 
                      href={campaign.id ? `/campaign/id/${campaign.id}` : '#'}
                      passHref
                    >
                      <motion.a
                        className="view-campaign-button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FiExternalLink />
                        <span>{t('campaigns.viewLanding', 'צפה בעמוד')}</span>
                      </motion.a>
                    </Link>
                    
                    <motion.button
                      className="edit-campaign-button"
                      onClick={() => handleEditCampaign(campaign.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <FiEdit2 />
                      <span>{t('common.edit', 'Edit')}</span>
                    </motion.button>
                    
                    <motion.button
                      className="delete-campaign-button"
                      onClick={() => setConfirmDelete(campaign.id)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <FiTrash2 />
                      <span>{t('common.delete', 'Delete')}</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            className="delete-confirmation-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="delete-confirmation-dialog"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h3>{t('campaigns.confirmDelete', 'Confirm Deletion')}</h3>
              <p>{t('campaigns.deleteWarning', 'Are you sure you want to delete this campaign? This action cannot be undone.')}</p>
              
              <div className="dialog-actions">
                <motion.button
                  className="cancel-button"
                  onClick={() => setConfirmDelete(null)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {t('common.cancel', 'Cancel')}
                </motion.button>
                
                <motion.button
                  className="confirm-delete-button"
                  onClick={() => handleDeleteCampaign(confirmDelete)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {t('common.delete', 'Delete')}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CampaignList;
