'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiCalendar, FiUsers, FiTrendingUp, FiArrowRight } from 'react-icons/fi';
import Link from 'next/link';
import { translateBatchWithServerApi } from '@/lib/browserTranslation';
import './PromotedCampaigns.css';

interface PromotedCampaign {
  id: string;
  name: string;
  shortDescription: string;
  financialGoal: number;
  mainImage: string;
  endDate: string;
  totalRaised: number;
  currency?: string;
  creator: {
    firstName: string;
    lastName: string;
  };
}

const PromotedCampaigns: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [campaigns, setCampaigns] = useState<PromotedCampaign[]>([]);
  const [translatedCampaigns, setTranslatedCampaigns] = useState<PromotedCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPromotedCampaigns();
  }, []);

  const fetchPromotedCampaigns = async () => {
    try {
      console.log('[PromotedCampaigns] Fetching promoted campaigns...');
      const response = await fetch('/api/campaigns/promoted');
      console.log('[PromotedCampaigns] API response status:', response.status, response.ok);
      if (!response.ok) {
        const errText = await response.text();
        console.error('[PromotedCampaigns] API error body:', errText);
        throw new Error('Failed to fetch promoted campaigns');
      }
      const data = await response.json();
      console.log('[PromotedCampaigns] Campaigns received:', data.length, 'campaigns');
      data.forEach((c: PromotedCampaign, i: number) => {
        const isCuid = /^c[a-z0-9]{24}$/.test(c.id);
        console.log(`[PromotedCampaigns] Campaign[${i}]: id="${c.id}" name="${c.name}" isCuid=${isCuid} → href="/campaign/id/${c.id}"`);
      });
      setCampaigns(data);
    } catch (err) {
      console.error('[PromotedCampaigns] Fetch error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isCancelled = false;

    const translateDynamicContent = async () => {
      if (!campaigns.length) {
        setTranslatedCampaigns([]);
        return;
      }

      const targetLanguage = i18n.language?.split('-')[0]?.toLowerCase() || 'en';
      if (targetLanguage === 'en') {
        setTranslatedCampaigns(campaigns);
        return;
      }

      const texts = campaigns.flatMap((campaign) => [campaign.name || '', campaign.shortDescription || '']);
      const translated = await translateBatchWithServerApi(texts, targetLanguage, 'en');
      if (translated.length !== texts.length || isCancelled) return;

      let cursor = 0;
      const nextCampaigns = campaigns.map((campaign) => ({
        ...campaign,
        name: translated[cursor++] || campaign.name,
        shortDescription: translated[cursor++] || campaign.shortDescription,
      }));

      setTranslatedCampaigns(nextCampaigns);
    };

    translateDynamicContent();

    return () => {
      isCancelled = true;
    };
  }, [campaigns, i18n.language]);

  const getCurrencySymbol = (currency: string = 'ILS') => {
    const symbols: Record<string, string> = { ILS: '₪', USD: '$', EUR: '€' };
    return symbols[currency] ?? currency;
  };

  const formatCurrency = (amount: number, currency: string = 'ILS') => {
    return `${getCurrencySymbol(currency)}${amount.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getProgressPercentage = (raised: number, goal: number) => {
    if (goal <= 0) return 0;
    return Math.min((raised / goal) * 100, 100);
  };


  if (loading) {
    return (
      <section className="promoted-campaigns-section">
        <div className="container">
          <div className="promoted-campaigns-loading">
            <div className="loading-spinner"></div>
            <p>{t('promotedCampaigns.loading', 'Loading featured campaigns...')}</p>
          </div>
        </div>
      </section>
    );
  }

  if (error || campaigns.length === 0) {
    return null; // Don't show the section if there are no promoted campaigns
  }

  const displayCampaigns = translatedCampaigns.length === campaigns.length ? translatedCampaigns : campaigns;

  return (
    <section className="promoted-campaigns-section">
      <div className="container">
        <motion.div
          className="promoted-campaigns-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="header-content">
            <div className="header-badge">
              <FiTrendingUp className="badge-icon" />
              <span>{t('promotedCampaigns.badge', 'Featured')}</span>
            </div>
            <h2 className="promoted-campaigns-title">
              {t('promotedCampaigns.title', 'Featured Campaigns')}
            </h2>
            <p className="promoted-campaigns-subtitle">
              {t('promotedCampaigns.subtitle', 'Discover impactful campaigns making a difference in communities worldwide')}
            </p>
          </div>
          <Link href="/campaign" style={{ textDecoration: 'none' }}>
            <motion.div
              className="view-all-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('promotedCampaigns.viewAll', 'View All Campaigns')}
              <FiArrowRight className="btn-icon" />
            </motion.div>
          </Link>
        </motion.div>

        <div className="promoted-campaigns-grid">
          {displayCampaigns.map((campaign, index) => {
            const progress = getProgressPercentage(campaign.totalRaised, campaign.financialGoal);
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
                  onClick={() => {
                    const isCuid = /^c[a-z0-9]{24}$/.test(campaign.id);
                    console.log(`[PromotedCampaigns] Card clicked — id="${campaign.id}" isCuid=${isCuid} navigating to="/campaign/id/${campaign.id}"`);
                  }}
                >
                  <div className="campaign-card">
                  <div className="campaign-image">
                    <div
                      className="campaign-image-backdrop"
                      style={{ backgroundImage: `url(${campaignImage})` }}
                    />
                    <div className="campaign-rank">#{index + 1}</div>
                    <div className="campaign-progress-chip">{progress.toFixed(0)}%</div>
                    <img
                      src={campaignImage}
                      alt={campaign.name}
                      className="campaign-image-main"
                      onError={(e) => {
                        if (e.currentTarget.src !== '/placeholder-campaign.svg') {
                          e.currentTarget.src = '/placeholder-campaign.svg';
                        }
                      }}
                    />
                    <div className="campaign-overlay">
                      <span className="view-campaign-btn">
                        {t('promotedCampaigns.viewCampaign', 'View Campaign')}
                        <FiArrowRight className="btn-icon" />
                      </span>
                    </div>
                  </div>

                  <div className="campaign-content">
                    <div className="campaign-meta">
                      <div className="creator-info">
                        <FiUsers className="meta-icon" />
                        <span>{campaign.creator.firstName} {campaign.creator.lastName}</span>
                      </div>
                      <div className="end-date">
                        <FiCalendar className="meta-icon" />
                        <span>{formatDate(campaign.endDate)}</span>
                      </div>
                    </div>

                    <h3 className="campaign-title">{campaign.name}</h3>
                    <p className="campaign-description">{campaign.shortDescription}</p>

                    <div className="campaign-progress">
                      <div className="progress-header">
                        <div className="raised-amount">
                          <FiTrendingUp className="amount-icon" />
                          <span className="amount">{formatCurrency(campaign.totalRaised, campaign.currency)}</span>
                          <span className="label">{t('promotedCampaigns.raised', 'raised')}</span>
                        </div>
                        <div className="goal-amount">
                          <span className="goal-label">{t('promotedCampaigns.goal', 'Goal:')} {formatCurrency(campaign.financialGoal, campaign.currency)}</span>
                        </div>
                      </div>

                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="progress-percentage">
                        {progress.toFixed(0)}% {t('promotedCampaigns.complete', 'complete')}
                      </div>
                    </div>
                  </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section >
  );
};

export default PromotedCampaigns;
