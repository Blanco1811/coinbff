'use client';

import React from 'react';
import { useCookiePolicy } from './useCookiePolicy';
import './CookiePolicy.css';

const CookiePolicy = () => {
  const { t } = useCookiePolicy();

  return (
    <div className="policy-container">
      <div className="policy-content">
        <h1 className="policy-title">{t('policies.cookieTitle', 'Cookie Policy')}</h1>
        
        <div className="policy-section">
          <h2>1. {t('policies.cookieIntro', 'Introduction')}</h2>
          <p>
            {t('policies.cookieIntroText', 
              'This Cookie Policy explains how CoinBFF uses cookies and similar technologies to recognize you when you visit our website. It explains what these technologies are and why we use them, as well as your rights to control our use of them.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>2. {t('policies.cookieWhatIs', 'What Are Cookies?')}</h2>
          <p>
            {t('policies.cookieWhatIsText', 
              'Cookies are small data files that are placed on your computer or mobile device when you visit a website. Cookies are widely used by website owners in order to make their websites work, or to work more efficiently, as well as to provide reporting information.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>3. {t('policies.cookieWhy', 'Why Do We Use Cookies?')}</h2>
          <p>
            {t('policies.cookieWhyText', 
              'We use first-party and third-party cookies for several reasons. Some cookies are required for technical reasons in order for our website to operate, and we refer to these as "essential" or "strictly necessary" cookies. Other cookies enable us to track and target the interests of our users to enhance the experience on our website. Third parties serve cookies through our website for advertising, analytics and other purposes.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>4. {t('policies.cookieTypes', 'Types of Cookies We Use')}</h2>
          <p>
            {t('policies.cookieTypesText', 
              'Essential cookies: These cookies are strictly necessary to provide you with services available through our website and to use some of its features, such as access to secure areas. Performance cookies: These cookies are used to enhance the performance and functionality of our website but are non-essential to their use. However, without these cookies, certain functionality may become unavailable. Analytics cookies: These cookies collect information that is used either in aggregate form to help us understand how our website is being used or how effective our marketing campaigns are, or to help us customize our website for you.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>5. {t('policies.cookieControl', 'How Can You Control Cookies?')}</h2>
          <p>
            {t('policies.cookieControlText', 
              'You have the right to decide whether to accept or reject cookies. You can exercise your cookie rights by setting your preferences in the Cookie Consent Manager. The Cookie Consent Manager allows you to select which categories of cookies you accept or reject. Essential cookies cannot be rejected as they are strictly necessary to provide you with services.')}
          </p>
        </div>

        <div className="policy-section">
          <h2>6. {t('policies.cookieUpdates', 'Changes to This Cookie Policy')}</h2>
          <p>
            {t('policies.cookieUpdatesText', 
              'We may update this Cookie Policy from time to time in order to reflect, for example, changes to the cookies we use or for other operational, legal or regulatory reasons. Please therefore re-visit this Cookie Policy regularly to stay informed about our use of cookies and related technologies.')}
          </p>
        </div>

        <div className="last-updated">
          {t('policies.lastUpdated', 'Last updated')}: {t('policies.date', 'May 24, 2025')}
        </div>
      </div>
    </div>
  );
};

export default CookiePolicy;
