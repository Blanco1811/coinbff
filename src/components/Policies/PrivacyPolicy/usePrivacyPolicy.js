'use client';

import { useTranslation } from 'react-i18next';

export const usePrivacyPolicy = () => {
  const { t } = useTranslation();
  
  return {
    t
  };
};
