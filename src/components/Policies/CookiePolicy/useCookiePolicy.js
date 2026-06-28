'use client';

import { useTranslation } from 'react-i18next';

export const useCookiePolicy = () => {
  const { t } = useTranslation();
  
  return {
    t
  };
};
