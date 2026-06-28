'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import RegistrationForm from '../RegistrationForm/RegistrationForm';
import { useHeroText } from './useHeroText';
import './HeroText.css';

const HeroText: React.FC = () => {
  const {
    t,
    isAuthenticated,
    showRegistrationForm,
    toggleRegistrationForm,
    containerVariants,
    itemVariants,
  } = useHeroText();

  const heroTitle = 'CoinBFF';
  const heroSlogan = t('hero.slogan', 'Launch Your Campaign. Make a Difference.');
  const heroSubtitle = t('hero.subtitle', 'The fundraising platform where anyone can create a campaign and rally their community to support the causes that matter most.');

  return (
    <section className="hero-text-section">
      <motion.div
        className="hero-text-container"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1 className="hero-title" variants={itemVariants}>
          {heroTitle}
        </motion.h1>
        
        <motion.h2 className="hero-slogan" variants={itemVariants}>
          {heroSlogan}
        </motion.h2>
        
        <motion.p className="hero-subtitle" variants={itemVariants}>
          {heroSubtitle}
        </motion.p>
        
        {!isAuthenticated && (
          <>
            <motion.button
              className="hero-cta"
              onClick={toggleRegistrationForm}
              variants={itemVariants}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {t('hero.cta')} <FiArrowRight className="arrow-icon" />
            </motion.button>
            
            <div className="hero-registration-form">
              <RegistrationForm isVisible={showRegistrationForm} />
            </div>
          </>
        )}
      </motion.div>
    </section>
  );
};

export default HeroText;
