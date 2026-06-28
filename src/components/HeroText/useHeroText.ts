'use client';

import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';

export const useHeroText = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  const toggleRegistrationForm = useCallback(() => {
    setShowRegistrationForm(prev => !prev);
  }, []);

  // Animation variants - these are standard and can be defined here or passed as props if they vary
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
        duration: 0.5,
        ease: [0.25, 0.1, 0.25, 1.0] // Cubic bezier for smoother motion
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { 
        duration: 0.7, 
        ease: [0.25, 0.1, 0.25, 1.0] // Cubic bezier for smoother motion
      }
    }
  };

  return {
    t,
    isAuthenticated,
    showRegistrationForm,
    toggleRegistrationForm,
    containerVariants,
    itemVariants,
  };
};
