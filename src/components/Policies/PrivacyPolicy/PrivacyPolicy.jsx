'use client';

import React from 'react';
import { usePrivacyPolicy } from './usePrivacyPolicy';
import './PrivacyPolicy.css';

const PrivacyPolicy = () => {
  const { t } = usePrivacyPolicy();

  return (
    <div className="policy-container">
      <div className="policy-content">
        <h1 className="policy-title">{t('policies.privacyTitle', 'Privacy Policy')}</h1>
        
        <div className="policy-section">
          <h2>1. {t('policies.privacyIntro', 'Introduction')}</h2>
          <p>
            {t('policies.privacyIntroText', 
              'CoinBFF ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our website and services.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>2. {t('policies.privacyCollect', 'Information We Collect')}</h2>
          <p>
            {t('policies.privacyCollectText', 
              'We may collect personal information that you voluntarily provide to us when you register for an account, express an interest in obtaining information about us or our products and services, participate in activities on the website, or otherwise contact us.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>3. {t('policies.privacyUse', 'How We Use Your Information')}</h2>
          <p>
            {t('policies.privacyUseText', 
              'We use personal information collected via our website for a variety of business purposes described below. We process your personal information for these purposes in reliance on our legitimate business interests, in order to enter into or perform a contract with you, with your consent, and/or for compliance with our legal obligations.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>4. {t('policies.privacyShare', 'Will Your Information Be Shared With Anyone?')}</h2>
          <p>
            {t('policies.privacyShareText', 
              'We only share information with your consent, to comply with laws, to provide you with services, to protect your rights, or to fulfill business obligations.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>5. {t('policies.privacySecurity', 'Security of Your Information')}</h2>
          <p>
            {t('policies.privacySecurityText', 
              'We use administrative, technical, and physical security measures to help protect your personal information. While we have taken reasonable steps to secure the personal information you provide to us, please be aware that despite our efforts, no security measures are perfect or impenetrable, and no method of data transmission can be guaranteed against any interception or other type of misuse.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>6. {t('policies.privacyContact', 'Contact Us')}</h2>
          <p>
            {t('policies.privacyContactText', 
              'If you have questions or comments about this policy, you may email us at privacy@coinbff.com.')}
          </p>
        </div>

        <div className="last-updated">
          {t('policies.lastUpdated', 'Last updated')}: {t('policies.date', 'May 24, 2025')}
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
