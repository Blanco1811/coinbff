'use client';

import React from 'react';
import { Header } from '@/components'; // Removed Footer import
import { useTranslation } from 'react-i18next';
import './WhitepaperPage.css';

const WhitepaperPage: React.FC = () => {
  const { i18n } = useTranslation();
  // Extract base language code (e.g., 'en' from 'en-US', 'he' from 'he-IL')
  const currentLanguage = i18n.language.split('-')[0];

  // Construct the whitepaper URL based on the current language
  // Assumes whitepaper files are named like 'coinbff-whitepaper-en.html', 'coinbff-whitepaper-he.html', etc., in the /public directory
  const whitepaperUrl = `/coinbff-whitepaper-${currentLanguage}.html`;

  return (
    <div className="whitepaper-page-container">
      <Header />
      <main className="whitepaper-content">
        <iframe
          src={whitepaperUrl}
          title={i18n.t('footer.whitepaper') || 'Whitepaper'} // Use translated title
          className="whitepaper-iframe"
        />
      </main>
      {/* Footer removed based on feedback */}
    </div>
  );
};

export default WhitepaperPage;
