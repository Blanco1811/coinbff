'use client';

import React from 'react';
import { useTermsOfService } from './useTermsOfService';
import './TermsOfService.css';

const TermsOfService = () => {
  const { t } = useTermsOfService();

  return (
    <div className="policy-container">
      <div className="policy-content">
        <h1 className="policy-title">{t('policies.termsTitle', 'Terms of Service')}</h1>
        
        <div className="policy-section">
          <h2>1. {t('policies.termsAcceptance', 'Acceptance of Terms')}</h2>
          <p>
            {t('policies.termsAcceptanceText', 
              'By accessing and using CoinBFF\'s services, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>2. {t('policies.termsEligibility', 'Eligibility')}</h2>
          <p>
            {t('policies.termsEligibilityText', 
              'You must be at least 18 years old to use our services. By using our services, you represent and warrant that you meet all eligibility requirements.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>3. {t('policies.termsAccountResponsibility', 'Account Responsibility')}</h2>
          <p>
            {t('policies.termsAccountResponsibilityText', 
              'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>4. {t('policies.termsServices', 'Services')}</h2>
          <p>
            {t('policies.termsServicesText', 
              'CoinBFF provides cryptocurrency educational content, tools, and resources. Our services are subject to change without notice.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>5. {t('policies.termsLimitations', 'Limitations of Liability')}</h2>
          <p>
            {t('policies.termsLimitationsText', 
              'CoinBFF is not responsible for any losses or damages that may result from your use of our services. Our services are provided "as is" without any warranties.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>6. {t('policies.termsChanges', 'Changes to Terms')}</h2>
          <p>
            {t('policies.termsChangesText', 
              'We reserve the right to modify these terms at any time. Your continued use of our services after such modifications constitutes your acceptance of the updated terms.')}
          </p>
        </div>

        <div className="last-updated">
          {t('policies.lastUpdated', 'Last updated')}: {t('policies.date', 'May 24, 2025')}
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;
