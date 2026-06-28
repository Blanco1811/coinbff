'use client';

import { useTranslation } from 'react-i18next';

export const useTermsOfService = () => {
  const { t } = useTranslation();
  
  return {
    t
  };
};
