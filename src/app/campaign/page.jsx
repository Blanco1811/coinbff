'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiCalendar, FiUsers, FiTrendingUp, FiArrowRight } from 'react-icons/fi';
import Link from 'next/link';
import './CampaignList.css';

const CampaignListPage = () => {
  const { t, i18n } = useTranslation();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const response = await fetch('/api/campaigns/active');
        if (!response.ok) {
          throw new Error('Failed to fetch campaigns');
        }
        const data = await response.json();
        setCampaigns(data);
      } catch (err) {
        console.error('Error fetching campaigns:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  const getCurrencySymbol = (currency) => {
    const symbols = { ILS: '₪', USD: '$', EUR: '€' };
    return symbols[currency] ?? currency ?? '₪';
  };

  const formatCurrency = (amount, currency = 'ILS') => {
    return `${getCurrencySymbol(currency)}${amount.toLocaleString()}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getTotalRaised = (campaign) => {
    if (campaign.totalRaised != null) return campaign.totalRaised;
    return campaign.donations?.reduce((sum, d) => sum + d.amount, 0) || 0;
  };

  const getProgressPercentage = (raised, goal) => {
    if (goal <= 0) return 0;
    return Math.min((raised / goal) * 100, 100);
  };

  if (loading) {
    return (
      <div className="campaign-list-page">
        <div className="container">
          <div className="campaign-list-loading">
            <div className="cl-loading-spinner"></div>
            <p>{t('campaignList.loading', 'Loading campaigns...')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="campaign-list-page">
        <div className="container">
          <div className="campaign-list-error">
            <h1>{t('campaignList.error', 'Error loading campaigns')}</h1>
            <p>{error}</p>
            <Link href="/" className="cl-back-button">
              {t('campaignList.backHome', 'Back to Home')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="campaign-list-page">
      <div className="container">
        <motion.div
          className="campaign-list-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="cl-header-content">
            <div className="cl-header-badge">
              <FiTrendingUp className="cl-badge-icon" />
              <span>{t('campaignList.badge', 'Active Campaigns')}</span>
            </div>
            <h1 className="cl-title">
              {t('campaignList.title', 'All Campaigns')}
            </h1>
            <p className="cl-subtitle">
              {t('campaignList.subtitle', 'Support the campaigns that matter to you')}
            </p>
          </div>
        </motion.div>

        {campaigns.length === 0 ? (
          <div className="cl-no-campaigns">
            <h2>{t('campaignList.noCampaigns', 'No active campaigns right now')}</h2>
            <p>{t('campaignList.checkBack', 'Check back soon or create your own campaign')}</p>
            <Link href="/campaigns/create" className="cl-create-btn">
              {t('campaignList.createCampaign', 'Create a Campaign')}
            </Link>
          </div>
        ) : (
          <div className="cl-campaigns-grid">
            {campaigns.map((campaign, index) => {
              const totalRaised = getTotalRaised(campaign);
              const progress = getProgressPercentage(totalRaised, campaign.financialGoal);
              const campaignImage = campaign.mainImage || '/placeholder-campaign.svg';

              return (
                <motion.div
                  key={campaign.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -8 }}
                >
                  <Link
                    href={`/campaign/id/${campaign.id}`}
                    style={{ textDecoration: 'none', display: 'block', color: 'inherit' }}
                  >
                    <div className="cl-campaign-card">
                      <div className="cl-campaign-image">
                        <div
                          className="cl-campaign-image-backdrop"
                          style={{ backgroundImage: `url(${campaignImage})` }}
                        />
                        <div className="cl-campaign-progress-chip">{progress.toFixed(0)}%</div>
                        <img
                          src={campaignImage}
                          alt={campaign.name}
                          className="cl-campaign-image-main"
                          onError={(e) => {
                            if (e.currentTarget.src !== '/placeholder-campaign.svg') {
                              e.currentTarget.src = '/placeholder-campaign.svg';
                            }
                          }}
                        />
                        <div className="cl-campaign-overlay">
                          <span className="cl-view-campaign-btn">
                            {t('campaignList.viewCampaign', 'View Campaign')}
                            <FiArrowRight className="cl-btn-icon" />
                          </span>
                        </div>
                      </div>

                      <div className="cl-campaign-content">
                        <div className="cl-campaign-meta">
                          {campaign.creator && (
                            <div className="cl-creator-info">
                              <FiUsers className="cl-meta-icon" />
                              <span>{campaign.creator.firstName} {campaign.creator.lastName}</span>
                            </div>
                          )}
                          <div className="cl-end-date">
                            <FiCalendar className="cl-meta-icon" />
                            <span>{formatDate(campaign.endDate)}</span>
                          </div>
                        </div>

                        <h3 className="cl-campaign-title">{campaign.name}</h3>
                        <p className="cl-campaign-description">{campaign.shortDescription}</p>

                        <div className="cl-campaign-progress">
                          <div className="cl-progress-header">
                            <div className="cl-raised-amount">
                              <FiTrendingUp className="cl-amount-icon" />
                              <span className="cl-amount">{formatCurrency(totalRaised, campaign.currency)}</span>
                              <span className="cl-label">{t('campaignList.raised', 'raised')}</span>
                            </div>
                            <div className="cl-goal-amount">
                              <span className="cl-goal-label">{t('campaignList.goal', 'Goal:')} {formatCurrency(campaign.financialGoal, campaign.currency)}</span>
                            </div>
                          </div>

                          <div className="cl-progress-bar">
                            <div
                              className="cl-progress-fill"
                              style={{ width: `${progress}%` }}
                            />
                          </div>

                          <div className="cl-progress-percentage">
                            {progress.toFixed(0)}% {t('campaignList.complete', 'complete')}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CampaignListPage;
