'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
// Roadmap functionality integrated directly into component
import './Roadmap.css';

const Roadmap: React.FC = () => {
  const { t } = useTranslation();
  
  // Integrated roadmap hook functionality
  const [isVisible, setIsVisible] = useState(false);
  const roadmapRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // When the section becomes visible in the viewport
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Once we've seen it, no need to keep observing
          if (roadmapRef.current) {
            observer.unobserve(roadmapRef.current);
          }
        }
      },
      {
        // Start animations when section is 20% visible
        threshold: 0.2,
        rootMargin: '0px'
      }
    );

    if (roadmapRef.current) {
      observer.observe(roadmapRef.current);
    }

    // Capture the ref value inside the effect to avoid stale ref in cleanup
    const currentRef = roadmapRef.current;
    
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);

  const roadmapData = [
    {
      phase: 'phase1',
      title: t('roadmap.phase1.title'),
      description: t('roadmap.phase1.description'),
      status: 'completed',
      icon: '🚀'
    },
    {
      phase: 'phase2',
      title: t('roadmap.phase2.title'),
      description: t('roadmap.phase2.description'),
      status: 'in-progress',
      icon: '🤝'
    },
    {
      phase: 'phase3',
      title: t('roadmap.phase3.title'),
      description: t('roadmap.phase3.description'),
      status: 'upcoming',
      icon: '📱'
    },
    {
      phase: 'phase4',
      title: t('roadmap.phase4.title'),
      description: t('roadmap.phase4.description'),
      status: 'upcoming',
      icon: '🌎'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' }
    }
  };

  return (
    <section id="roadmap" className="roadmap" ref={roadmapRef}>
      <div className="container">
        <motion.div
          className="roadmap-content"
          variants={containerVariants}
          initial="hidden"
          animate={isVisible ? 'visible' : 'hidden'}
        >
          <motion.div className="roadmap-header" variants={itemVariants}>
            <h2 className="section-title">{t('roadmap.title')}</h2>
            <div className="section-divider"></div>
          </motion.div>

          <div className="roadmap-timeline">
            {roadmapData.map((item, index) => (
              <motion.div
                key={item.phase}
                className={`timeline-item ${item.status}`}
                variants={itemVariants}
                custom={index}
              >
                <div className="timeline-content">
                  <div className="timeline-icon">{item.icon}</div>
                  <h3 className="timeline-title">{item.title}</h3>
                  <p className="timeline-description">{item.description}</p>
                  <div className="timeline-status">
                    <span className={`status-badge ${item.status}`}>
                      {item.status === 'completed' && t('roadmap.status.completed', 'Completed')}
                      {item.status === 'in-progress' && t('roadmap.status.inProgress', 'In Progress')}
                      {item.status === 'upcoming' && t('roadmap.status.upcoming', 'Upcoming')}
                    </span>
                  </div>
                </div>
                {index < roadmapData.length - 1 && (
                  <motion.div 
                    className="timeline-connector"
                    initial={{ height: 0 }}
                    animate={isVisible ? { height: '100%' } : { height: 0 }}
                    transition={{ duration: 1, delay: 0.5 + (index * 0.2) }}
                  ></motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
      
      <div className="roadmap-bg-elements">
        <div className="bg-element element-1"></div>
        <div className="bg-element element-2"></div>
        <div className="bg-element element-3"></div>
      </div>
    </section>
  );
};

export default Roadmap;
