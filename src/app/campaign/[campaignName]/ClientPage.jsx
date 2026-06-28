'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiCalendar, FiTarget, FiUser, FiMessageSquare, FiGift, FiShare2 } from 'react-icons/fi';
import DonationForm from '../../../components/Donations/DonationForm/DonationForm';
import ShareButtons from '../../../components/ShareButtons/ShareButtons';
import { getPreferredBrowserLanguage, translateBatchWithServerApi } from '../../../lib/browserTranslation';
import './CampaignPage.css';

const ClientPage = ({ params, searchParams }) => {
  const { t, i18n } = useTranslation();
  const { campaignName } = params;
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [raisedAmount, setRaisedAmount] = useState(0);
  const [rewards, setRewards] = useState([]);
  const [selectedReward, setSelectedReward] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [translatedCampaign, setTranslatedCampaign] = useState(null);
  const [translatedRewards, setTranslatedRewards] = useState([]);

  // Fetch campaign data
  const fetchCampaign = async () => {
      try {
        let response;

        // Check if campaignName looks like an ID (CUID format)
        const isCuid = /^c[a-z0-9]{24}$/.test(campaignName);

        console.log(`[ClientPage] fetchCampaign — campaignName="${campaignName}" isCuid=${isCuid}`);

        if (isCuid) {
          // Fetch campaign by ID
          const url = `/api/campaigns/public/${campaignName}`;
          console.log(`[ClientPage] Fetching by ID: ${url}`);
          response = await fetch(url);
        } else {
          // Fetch campaign by name
          const url = `/api/campaigns/by-name/${campaignName}`;
          console.log(`[ClientPage] Fetching by name: ${url}`);
          response = await fetch(url);
        }

        console.log(`[ClientPage] API response: status=${response.status} ok=${response.ok}`);

        if (!response.ok) {
          const errBody = await response.text();
          console.error(`[ClientPage] API error body:`, errBody);
          throw new Error('Campaign not found');
        }
        
        const data = await response.json();
        setCampaign(data);
        
        // Calculate progress percentage using real donation data
        if (data.financialGoal > 0) {
          const totalRaised = data.currentAmount || data.donations?.reduce((sum, donation) => sum + donation.amount, 0) || 0;
          const percentage = Math.min(100, Math.round((totalRaised / data.financialGoal) * 100));
          setProgress(percentage);
          setRaisedAmount(totalRaised);
        }

        // Load rewards
        try {
          const rewardsResponse = await fetch(`/api/campaigns/${data.id}/rewards`);
          if (rewardsResponse.ok) {
            const rewardsData = await rewardsResponse.json();
            let campaignRewards = rewardsData.rewards || [];

            // Always add custom amount option if it doesn't exist
            const hasCustom = campaignRewards.some(reward => reward.isCustom);
            if (!hasCustom) {
              campaignRewards.push({
                id: "custom-amount",
                title: "Custom Amount",
                description: "Choose your own donation amount",
                amount: "0",
                imageUrl: "",
                isUnlimited: true,
                maxQuantity: "",
                isCustom: true
              });
            }

            setRewards(campaignRewards);
          } else {
            // If no rewards file exists, create default custom amount
            setRewards([{
              id: "custom-amount",
              title: "Custom Amount",
              description: "Choose your own donation amount",
              amount: "0",
              imageUrl: "",
              isUnlimited: true,
              maxQuantity: "",
              isCustom: true
            }]);
          }
        } catch (rewardsError) {
          console.error('Error fetching rewards:', rewardsError);
          // If rewards loading fails, provide default custom amount
          setRewards([{
            id: "custom-amount",
            title: "Custom Amount",
            description: "Choose your own donation amount",
            amount: "0",
            imageUrl: "",
            isUnlimited: true,
            maxQuantity: "",
            isCustom: true
          }]);
        }
      } catch (err) {
        console.error('Error fetching campaign:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    if (campaignName) {
      fetchCampaign();
    }
  }, [campaignName]);

  useEffect(() => {
    setTranslatedCampaign(null);
    setTranslatedRewards([]);
  }, [campaign?.id]);

  useEffect(() => {
    let isCancelled = false;

    const autoTranslateDynamicContent = async () => {
      if (!campaign) {
        setTranslatedCampaign(null);
        return;
      }

      const targetLanguage = getPreferredBrowserLanguage();
      if (!targetLanguage) {
        setTranslatedCampaign(campaign);
        setTranslatedRewards(rewards);
        return;
      }

      const donationMessages = (campaign.donations || []).map((donation) => donation.message || '');
      const rewardTexts = [];
      const nonCustomRewardIndexes = [];

      rewards.forEach((reward, index) => {
        if (!reward.isCustom) {
          nonCustomRewardIndexes.push(index);
          rewardTexts.push(reward.title || '', reward.description || '');
        }
      });

      const textsToTranslate = [
        campaign.name || '',
        campaign.shortDescription || '',
        campaign.longDescription || '',
        ...donationMessages,
        ...rewardTexts,
      ];

      const translated = await translateBatchWithServerApi(textsToTranslate, targetLanguage);
      if (translated.length !== textsToTranslate.length) {
        return;
      }

      let cursor = 0;
      const name = translated[cursor++] || campaign.name;
      const shortDescription = translated[cursor++] || campaign.shortDescription;
      const longDescription = translated[cursor++] || campaign.longDescription;

      const translatedDonations = (campaign.donations || []).map((donation) => {
        const translatedMessage = translated[cursor++] || '';
        return {
          ...donation,
          message: donation.message ? translatedMessage || donation.message : donation.message,
        };
      });

      const nextRewards = rewards.map((reward) => ({ ...reward }));
      nonCustomRewardIndexes.forEach((rewardIndex) => {
        nextRewards[rewardIndex].title = translated[cursor++] || nextRewards[rewardIndex].title;
        nextRewards[rewardIndex].description = translated[cursor++] || nextRewards[rewardIndex].description;
      });

      if (!isCancelled) {
        setTranslatedCampaign({
          ...campaign,
          name,
          shortDescription,
          longDescription,
          donations: translatedDonations,
        });
        setTranslatedRewards(nextRewards);
      }
    };

    autoTranslateDynamicContent();

    return () => {
      isCancelled = true;
    };
  }, [campaign, rewards]);

  // Format dates
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(i18n.language, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Build embeddable URL from supported video providers
  const getVideoEmbedUrl = (rawUrl) => {
    if (!rawUrl) return null;

    try {
      const parsedUrl = new URL(rawUrl);
      const hostname = parsedUrl.hostname.toLowerCase().replace(/^www\./, '');
      const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
      let youtubeId = null;

      // YouTube links: watch, youtu.be, shorts, embed, live
      if (hostname === 'youtu.be') {
        youtubeId = pathParts[0] || null;
      } else if (hostname.endsWith('youtube.com') || hostname === 'youtube-nocookie.com') {
        youtubeId = parsedUrl.searchParams.get('v');

        if (!youtubeId && pathParts.length > 1 && ['shorts', 'embed', 'v', 'live'].includes(pathParts[0])) {
          youtubeId = pathParts[1];
        }
      }

      if (youtubeId && /^[a-zA-Z0-9_-]{11}$/.test(youtubeId)) {
        return `https://www.youtube.com/embed/${youtubeId}`;
      }

      // Vimeo links
      if (hostname.endsWith('vimeo.com')) {
        const vimeoId = pathParts.find(part => /^\d+$/.test(part));
        if (vimeoId) {
          return `https://player.vimeo.com/video/${vimeoId}`;
        }
      }
    } catch (_) {
      return null;
    }

    return null;
  };

  // Get currency symbol - use campaign currency
  const getCurrencySymbol = () => {
    const currency = campaign?.currency || 'ILS';
    const symbols = {
      'ILS': '₪',
      'USD': '$',
      'EUR': '€'
    };
    return symbols[currency] || currency;
  };

  // Handle reward selection - start donation process
  const handleRewardClick = (reward) => {
    // Handle custom amount validation
    if (reward.isCustom) {
      if (!customAmount || isNaN(parseFloat(customAmount)) || parseFloat(customAmount) <= 0) {
        // Don't open modal if amount is invalid - the button should be disabled anyway
        return;
      }
      // Create a modified reward with the custom amount
      const customReward = {
        ...reward,
        amount: parseFloat(customAmount)
      };
      setSelectedReward(customReward);
    } else {
      setSelectedReward(reward);
    }

    // Open donation form/modal
    setShowPaymentModal(true);
  };

  // Handle payment close
  const handlePaymentClose = () => {
    setShowPaymentModal(false);
    setSelectedReward(null);
    setCustomAmount('');
  };

  if (loading) {
    return (
      <div className="campaign-page-loading">
        <div className="loading-spinner"></div>
        <p>{t('campaignPage.loading')}</p>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="campaign-page-error">
        <h1>{t('campaignPage.notFound')}</h1>
        <p>{error || t('campaignPage.notFoundDesc')}</p>
        <div className="error-actions">
          <a href="/campaign" className="back-button">{t('campaignPage.backToList')}</a>
          <a href="/" className="back-button">{t('campaignPage.backToHome')}</a>
        </div>
      </div>
    );
  }

  const displayCampaign = translatedCampaign || campaign;
  const displayRewards = translatedRewards.length === rewards.length ? translatedRewards : rewards;
  const videoEmbedUrl = getVideoEmbedUrl(displayCampaign.videoUrl);
  const campaignUrl = typeof window !== 'undefined' ? window.location.href : '';
  const videoShareUrl = displayCampaign.videoUrl || campaignUrl;

  return (
    <div className="campaign-page-container">
      <div className="campaign-hero">
        <div className="campaign-header">
          <h1 className="campaign-title">{displayCampaign.name}</h1>
          <p className="campaign-subtitle">{displayCampaign.shortDescription}</p>
          <div className="campaign-share-bar">
            <ShareButtons
              url={campaignUrl}
              title={displayCampaign.name}
              description={displayCampaign.shortDescription}
              label={t('share.shareCampaign', 'Share this campaign')}
            />
          </div>
        </div>
        
        {displayCampaign.mainImage && (
          <div className="campaign-header-image">
            <img src={displayCampaign.mainImage} alt={displayCampaign.name} />
          </div>
        )}
      </div>
      
      <div className="campaign-content">
        <div className="campaign-main">
          <div className="campaign-section">
            {videoEmbedUrl && (
              <div className="video-share-wrapper">
                <div className="campaign-video">
                  <iframe
                    src={videoEmbedUrl}
                    title={displayCampaign.name}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <div className="video-share-bar">
                  <ShareButtons
                    url={videoShareUrl}
                    title={displayCampaign.name}
                    variant="compact"
                    label={t('share.shareVideo', 'Share video')}
                  />
                </div>
              </div>
            )}
            
            {displayCampaign.longDescription && (
              <div className="campaign-description">
                <h2>{t('campaignPage.aboutTitle')}</h2>
                {displayCampaign.longDescription.split('\n').map((paragraph, index) => (
                  paragraph.trim() ? <p key={index}>{paragraph}</p> : null
                ))}
              </div>
            )}


            {displayCampaign.showDonationsPublicly && (
              <div className="recent-donations-main">
                <h3>{t('campaignPage.recentDonations')}</h3>
                <div className="donations-list">
                  {displayCampaign.donations && displayCampaign.donations.length > 0 ? (
                    displayCampaign.donations.slice(0, 5).map((donation) => (
                      <div key={donation.id} className="donation-item">
                        <div className="donor-info">
                          <FiUser />
                          <span className="donor-name">{donation.donorName}</span>
                        </div>
                        <span className="donation-amount">{getCurrencySymbol()}{donation.amount.toLocaleString()}</span>
                        <div className="donation-date">
                          {new Date(donation.createdAt).toLocaleDateString(i18n.language, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                        {displayCampaign.allowDonorMessages && donation.message && (
                          <div className="donation-message">
                            <FiMessageSquare />
                            <span>{donation.message}</span>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="no-donations">
                      <p>{t('campaignPage.noDonations')}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="campaign-sidebar">
          <div className="campaign-progress-card" style={{ borderColor: 'var(--brand-accent)' }}>
            <h3>{t('campaignPage.campaignProgress')}</h3>

            <div className="campaign-goal">
              <FiTarget />
              <span>{t('campaignPage.goal')} {getCurrencySymbol()}{displayCampaign.financialGoal.toLocaleString()}</span>
            </div>
            
            <div className="progress-container">
              <div
                className="progress-bar"
                style={{
                  width: `${progress}%`,
                  backgroundColor: 'var(--brand-accent)'
                }}
              ></div>
            </div>
            
            <div className="progress-stats">
              <span className="progress-percentage">{progress}%</span>
              <span className="amount-raised">
                {getCurrencySymbol()}{raisedAmount.toLocaleString()} {t('campaignPage.raised')}
              </span>
            </div>

            {displayRewards && displayRewards.length > 0 ? (
              <div className="sidebar-rewards-section">
                <h4>
                  <FiGift /> {t('campaignPage.chooseReward')}
                </h4>
                <div className="sidebar-rewards-grid">
                  {displayRewards.map((reward) => (
                    reward.isCustom ? (
                      <div key={reward.id} className="sidebar-custom-amount-card">
                        <h5 className="sidebar-reward-title">{t('campaignPage.customAmount')}</h5>
                        <div className="custom-amount-input-group">
                          <span className="currency-symbol">{getCurrencySymbol()}</span>
                          <input
                            type="number"
                            placeholder={t('campaignPage.enterAmount')}
                            value={customAmount}
                            onChange={(e) => setCustomAmount(e.target.value)}
                            className="custom-amount-input"
                            min="1"
                          />
                        </div>
                        <motion.button
                          className="custom-donate-button"
                          onClick={() => handleRewardClick(reward)}
                          style={{ backgroundColor: 'var(--brand-accent)' }}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={!customAmount || parseFloat(customAmount) <= 0}
                        >
                          {t('campaignPage.donateNow')}
                        </motion.button>
                      </div>
                    ) : (
                      <motion.div
                        key={reward.id}
                        className={`sidebar-reward-card ${selectedReward?.id === reward.id ? 'selected' : ''}`}
                        onClick={() => handleRewardClick(reward)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="sidebar-reward-content">
                          <h5 className="sidebar-reward-title">{reward.title}</h5>
                          {reward.description && (
                            <p className="sidebar-reward-description">{reward.description}</p>
                          )}
                          <div className="sidebar-reward-amount">
                            {`${getCurrencySymbol()}${Number(reward.amount).toLocaleString()}`}
                          </div>
                          {!reward.isUnlimited && reward.maxQuantity && (
                            <div className="sidebar-reward-quantity">
                              {t('campaignPage.limited')} {reward.maxQuantity}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )
                  ))}
                </div>
              </div>
            ) : (
              <motion.button
                className="donate-button"
                style={{ backgroundColor: 'var(--brand-ink)' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => document.getElementById('donation-section').scrollIntoView({ behavior: 'smooth' })}
              >
                {t('campaignPage.donateNow')}
              </motion.button>
            )}
          </div>

          <div className="campaign-info-card">
            <div className="campaign-dates">
              <div className="date-item">
                <FiCalendar />
                <div>
                  <span className="date-label">{t('campaignPage.startDate')}</span>
                  <span className="date-value">{formatDate(displayCampaign.startDate)}</span>
                </div>
              </div>
              <div className="date-item">
                <FiCalendar />
                <div>
                  <span className="date-label">{t('campaignPage.endDate')}</span>
                  <span className="date-value">{formatDate(displayCampaign.endDate)}</span>
                </div>
              </div>
            </div>
          </div>

          {displayCampaign.walletAddress && (
            <div className="campaign-wallet-card">
              <h3>🏦 {t('campaignPage.cryptoDonate')}</h3>
              <p className="wallet-description">{t('campaignPage.cryptoDesc')}</p>
              <div className="wallet-address-container">
                <code className="wallet-address" title="Click to copy">
                  {displayCampaign.walletAddress}
                </code>
                <button 
                  className="copy-button"
                  onClick={() => {
                    navigator.clipboard.writeText(displayCampaign.walletAddress);
                    // Simple feedback - could be enhanced with a toast
                    const btn = event.target;
                    btn.textContent = '✅ Copied!';
                    setTimeout(() => btn.textContent = '📋 Copy', 2000);
                  }}
                  title={t('campaignPage.copy')}
                >
                  📋 {t('campaignPage.copy')}
                </button>
              </div>
              <p className="wallet-note">
                <strong>⚠️ {t('campaignPage.important')}</strong> {t('campaignPage.cryptoWarning')}
              </p>
            </div>
          )}
          
        </div>
      </div>

      {/* Donation Form Modal */}
      {showPaymentModal && (
        <div className="donation-modal-overlay" onClick={handlePaymentClose}>
          <div className="donation-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-button" onClick={handlePaymentClose}>
              ×
            </button>
            <DonationForm
              campaignId={campaign.id}
              campaignData={campaign}
              campaignCurrency={campaign.currency || 'ILS'}
              allowAnonymous={campaign.allowAnonymousDonations}
              allowMessages={campaign.allowDonorMessages}
              selectedReward={selectedReward}
              onDonationComplete={() => {
                setShowPaymentModal(false);
                setSelectedReward(null);
                setCustomAmount('');
                // Refresh campaign data
                fetchCampaign();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientPage;
