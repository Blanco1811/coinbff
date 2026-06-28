'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
// Tokenomics functionality integrated directly into component
import './Tokenomics.css';

const Tokenomics: React.FC = () => {
  const { t } = useTranslation();
  
  // Integrated tokenomics hook functionality
  const [isVisible, setIsVisible] = useState(false);
  const tokenomicsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // When the section becomes visible in the viewport
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Once we've seen it, no need to keep observing
          if (tokenomicsRef.current) {
            observer.unobserve(tokenomicsRef.current);
          }
        }
      },
      {
        // Start animations when section is 20% visible
        threshold: 0.2,
        rootMargin: '0px'
      }
    );

    if (tokenomicsRef.current) {
      observer.observe(tokenomicsRef.current);
    }

    // Capture the ref value inside the effect to avoid stale ref in cleanup
    const currentRef = tokenomicsRef.current;
    
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  const distributionData = [
    // Added Founder allocations per request
    { id: 'founderLongTerm', label: t('tokenomics.distribution.founderLongTerm'), value: 30, color: '#FF8A65' },
    { id: 'founderOperational', label: t('tokenomics.distribution.founderOperational'), value: 18, color: '#FF7043' },
    // Split of remaining 52%
    { id: 'community', label: t('tokenomics.distribution.community'), value: 22, color: '#5AB9FE' },
    { id: 'charity', label: t('tokenomics.distribution.charity'), value: 12, color: '#8F66FF' },
    { id: 'development', label: t('tokenomics.distribution.development'), value: 10, color: '#6E8FFF' },
    { id: 'team', label: t('tokenomics.distribution.team'), value: 5, color: '#7B5AE0' },
    { id: 'reserve', label: t('tokenomics.distribution.reserve'), value: 3, color: '#9C52FD' }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' }
    }
  };

  return (
    <section id="tokenomics" className="tokenomics" ref={tokenomicsRef}>
      <div className="container">
        <motion.div
          className="tokenomics-content"
          variants={containerVariants}
          initial="hidden"
          animate={isVisible ? 'visible' : 'hidden'}
        >
          <motion.div className="tokenomics-header" variants={itemVariants}>
            <h2 className="section-title">{t('tokenomics.title')}</h2>
            <div className="section-divider"></div>
            <p className="token-supply">{t('tokenomics.supply')}</p>
          </motion.div>

          <motion.div className="tokenomics-grid" variants={itemVariants}>
            <div className="distribution-chart">
              <h3 className="distribution-title">{t('tokenomics.distribution.title')}</h3>
              
              <div className="chart-container">
                <div className="pie-chart">
                  {distributionData.map((item, index) => (
                    <motion.div
                      key={item.id}
                      className="pie-segment"
                      style={{
                        '--color': item.color,
                        '--start': distributionData.slice(0, index).reduce((acc, curr) => acc + curr.value, 0),
                        '--value': item.value
                      } as React.CSSProperties}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ 
                        duration: 0.5, 
                        delay: isVisible ? 0.5 + (index * 0.1) : 0,
                        ease: "backOut" 
                      }}
                    ></motion.div>
                  ))}
                  <div className="pie-center">
                    <span className="pie-label">BFF</span>
                  </div>
                </div>
              </div>

              <div className="distribution-legend">
                {distributionData.map((item) => (
                  <motion.div 
                    key={item.id} 
                    className="legend-item"
                    whileHover={{ scale: 1.05 }}
                  >
                    <div 
                      className="legend-color" 
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <div className="legend-label">{item.label}</div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="tokenomics-info">
              <motion.div 
                className="info-card"
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
              >
                <h3>{t('tokenomics.mechanics.title')}</h3>
                <p>{t('tokenomics.mechanics.description')}</p>
              </motion.div>
              
              <motion.div 
                className="info-card"
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
              >
                <h3>{t('tokenomics.staking.title')}</h3>
                <p>{t('tokenomics.staking.description')}</p>
              </motion.div>
              
              <motion.div 
                className="info-card"
                variants={itemVariants}
                whileHover={{ scale: 1.02 }}
              >
                <h3>{t('tokenomics.governance.title')}</h3>
                <p>{t('tokenomics.governance.description')}</p>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Tokenomics;
