'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  FiSave,
  FiX,
  FiCalendar,
  FiDollarSign,
  FiImage,
  FiVideo,
  FiCheckSquare,
  FiLink,
  FiHash,
  FiKey,
  FiGift,
  FiPlus,
  FiMinus,
  FiUsers,
  FiTrash2
} from 'react-icons/fi';
import ImageUploader from '../../ImageUploader/ImageUploader';
import { useCampaignForm } from './useCampaignForm';
import './CampaignForm.css';

const CampaignForm = ({ campaignId = null, isAdminMode = false }) => {
  const { t } = useTranslation();
  const {
    formData,
    setFormData,
    errors,
    loading,
    isSubmitting,
    handleSubmit,
    handleCancel,
    addReward,
    updateReward,
    removeReward,
    fakeDonations,
    addFakeDonation,
    removeFakeDonation
  } = useCampaignForm(campaignId, isAdminMode);

  const [newFakeDonation, setNewFakeDonation] = React.useState({
    donorName: '',
    amount: '',
    message: '',
    createdAt: new Date().toISOString().split('T')[0]
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleAddFakeDonation = async () => {
    if (!newFakeDonation.donorName || !newFakeDonation.amount) {
      alert('Please enter donor name and amount');
      return;
    }

    try {
      await addFakeDonation(newFakeDonation);
      setNewFakeDonation({
        donorName: '',
        amount: '',
        message: '',
        createdAt: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      alert('Failed to add fake donation');
    }
  };

  const getCurrencySymbol = () => {
    const symbols = {
      'ILS': '₪',
      'USD': '$',
      'EUR': '€'
    };
    return symbols[formData.currency] || '₪';
  };

  const isEditMode = !!campaignId;

  return (
    <div className="campaign-form-container">
      <div className="campaign-form-header">
        <h1>
          {isEditMode 
            ? t('campaigns.editCampaign', 'Edit Campaign') 
            : t('campaigns.createCampaign', 'Create New Campaign')}
        </h1>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>{t('common.loading', 'Loading...')}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="campaign-form">
          <div className="form-section">
            <h2>{t('campaigns.basicInfo', 'Basic Information')}</h2>
            
            <div className="form-group">
              <label htmlFor="name">{t('campaigns.name', 'Campaign Name')}*</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={t('campaigns.namePlaceholder', 'Enter campaign name')}
                required
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <div className="error-message">{errors.name}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="shortDescription">{t('campaigns.shortDescription', 'Short Description')}*</label>
              <input
                type="text"
                id="shortDescription"
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleChange}
                placeholder={t('campaigns.shortDescPlaceholder', 'Brief description (max 150 chars)')}
                maxLength={150}
                required
                className={errors.shortDescription ? 'error' : ''}
              />
              {errors.shortDescription && <div className="error-message">{errors.shortDescription}</div>}
            </div>

            <div className="form-group">
              <label htmlFor="longDescription">{t('campaigns.longDescription', 'Full Description')}*</label>
              <textarea
                id="longDescription"
                name="longDescription"
                value={formData.longDescription}
                onChange={handleChange}
                placeholder={t('campaigns.longDescPlaceholder', 'Detailed description of your campaign')}
                rows={5}
                required
                className={errors.longDescription ? 'error' : ''}
              />
              {errors.longDescription && <div className="error-message">{errors.longDescription}</div>}
            </div>
          </div>

          <div className="form-section">
            <h2>{t('campaigns.financialInfo', 'Financial Information')}</h2>

            <div className="form-group">
              <label htmlFor="currency">
                <FiDollarSign /> {t('campaigns.currency', 'Campaign Currency')}*
              </label>
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                required
                className={errors.currency ? 'error' : ''}
              >
                <option value="ILS">₪ ILS - Israeli Shekel</option>
                <option value="USD">$ USD - US Dollar</option>
                <option value="EUR">€ EUR - Euro</option>
              </select>
              {errors.currency && <div className="error-message">{errors.currency}</div>}
              <div className="help-text">{t('campaigns.currencyHelp', 'All amounts in this campaign will be displayed in this currency')}</div>
            </div>

            <div className="form-group">
              <label htmlFor="financialGoal">
                <FiDollarSign /> {t('campaigns.financialGoal', 'Financial Goal')}*
              </label>
              <input
                type="number"
                id="financialGoal"
                name="financialGoal"
                value={formData.financialGoal}
                onChange={handleChange}
                placeholder="10000"
                min="1"
                required
                className={errors.financialGoal ? 'error' : ''}
              />
              {errors.financialGoal && <div className="error-message">{errors.financialGoal}</div>}
            </div>

            <div className="form-group checkbox-group">
              <input
                type="checkbox"
                id="autoCompleteOnGoal"
                name="autoCompleteOnGoal"
                checked={formData.autoCompleteOnGoal}
                onChange={handleChange}
              />
              <label htmlFor="autoCompleteOnGoal">
                <FiCheckSquare /> {t('campaigns.autoComplete', 'Automatically complete campaign when goal is reached')}
              </label>
            </div>
          </div>

          <div className="form-section">
            <h2>{t('campaigns.datesSection', 'Campaign Dates')}</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startDate">
                  <FiCalendar /> {t('campaigns.startDate', 'Start Date')}*
                </label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className={errors.startDate ? 'error' : ''}
                />
                {errors.startDate && <div className="error-message">{errors.startDate}</div>}
              </div>

              <div className="form-group">
                <label htmlFor="endDate">
                  <FiCalendar /> {t('campaigns.endDate', 'End Date')}*
                </label>
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  className={errors.endDate ? 'error' : ''}
                />
                {errors.endDate && <div className="error-message">{errors.endDate}</div>}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>{t('campaigns.mediaSection', 'Media')}</h2>
            
            <div className="form-group">
              <ImageUploader
                label={<>
                  <FiImage /> {t('campaigns.mainImage', 'Main Image')}
                </>}
                value={formData.mainImage}
                onChange={handleChange}
                required
                error={errors.mainImage}
                helpText={t('campaigns.mainImageHelp', 'Main image to represent your campaign')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="videoUrl">
                <FiVideo /> {t('campaigns.videoUrl', 'Video URL')}
              </label>
              <input
                type="url"
                id="videoUrl"
                name="videoUrl"
                value={formData.videoUrl || ''}
                onChange={handleChange}
                placeholder="https://youtube.com/watch?v=xxxxx or /shorts/xxxxx"
                className={errors.videoUrl ? 'error' : ''}
              />
              {errors.videoUrl && <div className="error-message">{errors.videoUrl}</div>}
              <div className="help-text">{t('campaigns.videoUrlHelp', 'YouTube or Vimeo URL (optional)')}</div>
            </div>
          </div>

          <div className="form-section">
            <h2>{t('campaigns.donationSettings', 'Donation Settings')}</h2>
            
            <div className="form-group">
              <label htmlFor="paymentUrl">
                <FiLink /> {t('campaigns.paymentUrl', 'Payment URL')}*
              </label>
              <input
                type="url"
                id="paymentUrl"
                name="paymentUrl"
                value={formData.paymentUrl || ''}
                onChange={handleChange}
                placeholder="https://paypal.me/username or https://bit.ly/donation-link"
                required
                className={errors.paymentUrl ? 'error' : ''}
              />
              {errors.paymentUrl && <div className="error-message">{errors.paymentUrl}</div>}
              <div className="help-text">{t('campaigns.paymentUrlHelp', 'Link where users will be redirected to make donations (PayPal, Bank transfer page, etc.)')}</div>
            </div>

            <div className="form-group">
              <label htmlFor="mosadID">
                <FiHash /> {t('campaigns.mosadID', 'Nedarim Mosad ID')}
              </label>
              <input
                type="text"
                id="mosadID"
                name="mosadID"
                value={formData.mosadID || ''}
                onChange={handleChange}
                placeholder={t('campaigns.mosadIDPlaceholder', 'Digits provided by Nedarim')}
                inputMode="numeric"
                pattern="[0-9]*"
                className={errors.mosadID ? 'error' : ''}
              />
              {errors.mosadID && <div className="error-message">{errors.mosadID}</div>}
              <div className="help-text">
                {t('campaigns.mosadIDHelp', 'If left empty the global default is used.')}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="apiValid">
                <FiKey /> {t('campaigns.apiValid', 'Nedarim ApiValid Token')}
              </label>
              <input
                type="text"
                id="apiValid"
                name="apiValid"
                value={formData.apiValid || ''}
                onChange={handleChange}
                placeholder={t('campaigns.apiValidPlaceholder', 'Paste the ApiValid value from Nedarim')}
              />
              <div className="help-text">
                {t('campaigns.apiValidHelp', 'Leave blank to fallback to the default site credentials.')}
              </div>
            </div>

            <div className="form-group checkbox-group">
              <input
                type="checkbox"
                id="allowDonorMessages"
                name="allowDonorMessages"
                checked={formData.allowDonorMessages}
                onChange={handleChange}
              />
              <label htmlFor="allowDonorMessages">
                <FiCheckSquare /> {t('campaigns.allowDonorMessages', 'Allow donors to leave messages')}
              </label>
            </div>

            <div className="form-group checkbox-group">
              <input
                type="checkbox"
                id="allowAnonymousDonations"
                name="allowAnonymousDonations"
                checked={formData.allowAnonymousDonations}
                onChange={handleChange}
              />
              <label htmlFor="allowAnonymousDonations">
                <FiCheckSquare /> {t('campaigns.allowAnonymousDonations', 'Allow anonymous donations')}
              </label>
            </div>

            <div className="form-group checkbox-group">
              <input
                type="checkbox"
                id="showDonationsPublicly"
                name="showDonationsPublicly"
                checked={formData.showDonationsPublicly}
                onChange={handleChange}
              />
              <label htmlFor="showDonationsPublicly">
                <FiCheckSquare /> {t('campaigns.showDonationsPublicly', 'Show donations publicly')}
              </label>
            </div>
          </div>

          <div className="form-section">
            <h2>
              <FiGift /> {t('campaigns.rewardsSection', 'Rewards & Perks')}
            </h2>
            <p className="help-text">{t('campaigns.rewardsHelp', 'Add rewards to incentivize donations')}</p>

            <div className="rewards-list">
              {(formData.rewards || []).map((reward, index) => (
                <div key={reward.id} className="reward-item">
                  <div className="reward-header">
                    <h4>{t('campaigns.reward', 'Reward')} #{index + 1}</h4>
                    <button
                      type="button"
                      className="remove-reward-btn"
                      onClick={() => removeReward(reward.id)}
                      title={t('common.remove', 'Remove')}
                    >
                      <FiMinus />
                    </button>
                  </div>

                  <div className="reward-content">
                    <div className="form-row">
                      <div className="form-group">
                        <label>{t('campaigns.rewardTitle', 'Title')}*</label>
                        <input
                          type="text"
                          value={reward.title}
                          onChange={(e) => updateReward(reward.id, 'title', e.target.value)}
                          placeholder={t('campaigns.rewardTitlePlaceholder', 'e.g., Special Thank You')}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>{t('campaigns.rewardAmount', 'Minimum Amount')}*</label>
                        <input
                          type="number"
                          value={reward.amount}
                          onChange={(e) => updateReward(reward.id, 'amount', e.target.value)}
                          placeholder="100"
                          min="1"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>{t('campaigns.rewardDescription', 'Description')}*</label>
                      <textarea
                        value={reward.description}
                        onChange={(e) => updateReward(reward.id, 'description', e.target.value)}
                        placeholder={t('campaigns.rewardDescriptionPlaceholder', 'Describe what the donor will receive')}
                        rows={2}
                        required
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>{t('campaigns.rewardImage', 'Image URL')}</label>
                        <input
                          type="url"
                          value={reward.imageUrl}
                          onChange={(e) => updateReward(reward.id, 'imageUrl', e.target.value)}
                          placeholder="https://example.com/reward-image.jpg"
                        />
                      </div>

                      <div className="form-group">
                        <div className="checkbox-group">
                          <input
                            type="checkbox"
                            id={`unlimited-${reward.id}`}
                            checked={reward.isUnlimited}
                            onChange={(e) => updateReward(reward.id, 'isUnlimited', e.target.checked)}
                          />
                          <label htmlFor={`unlimited-${reward.id}`}>
                            {t('campaigns.unlimitedQuantity', 'Unlimited quantity')}
                          </label>
                        </div>

                        {!reward.isUnlimited && (
                          <input
                            type="number"
                            value={reward.maxQuantity}
                            onChange={(e) => updateReward(reward.id, 'maxQuantity', e.target.value)}
                            placeholder={t('campaigns.maxQuantity', 'Max quantity')}
                            min="1"
                            style={{ marginTop: '8px' }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="add-reward-btn"
              onClick={addReward}
            >
              <FiPlus />
              <span>{t('campaigns.addReward', 'Add Reward')}</span>
            </button>
          </div>

          {isEditMode && (
            <div className="form-section">
              <h2>
                <FiUsers /> {t('campaigns.fakeDonationsSection', 'Placeholder Donations')}
              </h2>
              <p className="help-text">
                {t('campaigns.fakeDonationsHelp', 'Add placeholder donations to make your campaign look more active. These will be displayed publicly and will count toward your goal.')}
              </p>

              {fakeDonations && fakeDonations.length > 0 && (
                <div className="fake-donations-list">
                  {fakeDonations.map((donation) => (
                    <div key={donation.id} className="fake-donation-item">
                      <div className="fake-donation-header">
                        <strong>{donation.donorName}</strong>
                        <span className="fake-donation-amount">{getCurrencySymbol()}{donation.amount}</span>
                        <button
                          type="button"
                          className="remove-fake-donation-btn"
                          onClick={() => removeFakeDonation(donation.id)}
                          title={t('common.remove', 'Remove')}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                      {donation.message && (
                        <p className="fake-donation-message">{donation.message}</p>
                      )}
                      <small className="fake-donation-date">
                        {new Date(donation.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                  ))}
                </div>
              )}

              <div className="add-fake-donation-form">
                <h4>{t('campaigns.addFakeDonation', 'Add Placeholder Donation')}</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t('campaigns.donorName', 'Donor Name')}*</label>
                    <input
                      type="text"
                      value={newFakeDonation.donorName}
                      onChange={(e) => setNewFakeDonation({ ...newFakeDonation, donorName: e.target.value })}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('campaigns.amount', 'Amount')} ({getCurrencySymbol()})*</label>
                    <input
                      type="number"
                      value={newFakeDonation.amount}
                      onChange={(e) => setNewFakeDonation({ ...newFakeDonation, amount: e.target.value })}
                      placeholder="100"
                      min="1"
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('campaigns.donationDate', 'Date')}</label>
                    <input
                      type="date"
                      value={newFakeDonation.createdAt}
                      onChange={(e) => setNewFakeDonation({ ...newFakeDonation, createdAt: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>{t('campaigns.donationMessage', 'Message (Optional)')}</label>
                  <textarea
                    value={newFakeDonation.message}
                    onChange={(e) => setNewFakeDonation({ ...newFakeDonation, message: e.target.value })}
                    placeholder="Great cause!"
                    rows={2}
                  />
                </div>
                <button
                  type="button"
                  className="add-reward-btn"
                  onClick={handleAddFakeDonation}
                >
                  <FiPlus />
                  <span>{t('campaigns.addFakeDonation', 'Add Placeholder Donation')}</span>
                </button>
              </div>
            </div>
          )}

          <div className="form-actions">
            <motion.button
              type="button"
              className="cancel-button"
              onClick={handleCancel}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={isSubmitting}
            >
              <FiX />
              <span>{t('common.cancel', 'Cancel')}</span>
            </motion.button>
            
            <motion.button
              type="submit"
              className="submit-button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={isSubmitting}
            >
              <FiSave />
              <span>
                {isSubmitting 
                  ? t('common.saving', 'Saving...') 
                  : isEditMode 
                    ? t('common.save', 'Save Changes') 
                    : t('campaigns.createCampaign', 'Create Campaign')}
              </span>
            </motion.button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CampaignForm;
