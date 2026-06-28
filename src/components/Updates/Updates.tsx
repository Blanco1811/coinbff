'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiClock, FiInfo, FiSpeaker, FiStar } from 'react-icons/fi';
import { translateBatchWithServerApi } from '@/lib/browserTranslation';
import './Updates.css';

interface Update {
  id: string;
  title: string;
  content: string;
  type: string;
  isActive: boolean;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

const Updates: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [updates, setUpdates] = useState<Update[]>([]);
  const [translatedUpdates, setTranslatedUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedUpdate, setExpandedUpdate] = useState<string | null>(null);

  useEffect(() => {
    fetchUpdates();
  }, []);

  const fetchUpdates = async () => {
    try {
      const response = await fetch('/api/updates');
      if (!response.ok) {
        throw new Error('Failed to fetch updates');
      }
      const data = await response.json();
      setUpdates(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isCancelled = false;

    const translateDynamicContent = async () => {
      if (!updates.length) {
        setTranslatedUpdates([]);
        return;
      }

      const targetLanguage = i18n.language?.split('-')[0]?.toLowerCase() || 'en';
      if (targetLanguage === 'en') {
        setTranslatedUpdates(updates);
        return;
      }

      const texts = updates.flatMap((update) => [update.title || '', update.content || '']);
      const translated = await translateBatchWithServerApi(texts, targetLanguage, 'en');
      if (translated.length !== texts.length || isCancelled) return;

      let cursor = 0;
      const nextUpdates = updates.map((update) => ({
        ...update,
        title: translated[cursor++] || update.title,
        content: translated[cursor++] || update.content,
      }));

      setTranslatedUpdates(nextUpdates);
    };

    translateDynamicContent();

    return () => {
      isCancelled = true;
    };
  }, [updates, i18n.language]);

  const getUpdateIcon = (type: string) => {
    switch (type) {
      case 'announcement':
        return <FiSpeaker className="update-icon" />;
      case 'feature':
        return <FiStar className="update-icon" />;
      case 'general':
      default:
        return <FiInfo className="update-icon" />;
    }
  };

  const getUpdateTypeLabel = (type: string) => {
    switch (type) {
      case 'announcement':
        return t('updates.announcement', 'Announcement');
      case 'feature':
        return t('updates.feature', 'New Feature');
      case 'general':
      default:
        return t('updates.general', 'Update');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const toggleExpanded = (updateId: string) => {
    setExpandedUpdate(expandedUpdate === updateId ? null : updateId);
  };

  if (loading) {
    return (
      <section className="updates-section">
        <div className="container">
          <div className="updates-loading">
            <div className="loading-spinner"></div>
            <p>{t('updates.loading', 'Loading updates...')}</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="updates-section">
        <div className="container">
          <div className="updates-error">
            <p>{t('updates.error', 'Failed to load updates')}</p>
          </div>
        </div>
      </section>
    );
  }

  if (updates.length === 0) {
    return null; // Don't show the section if there are no updates
  }

  const displayUpdates = translatedUpdates.length === updates.length ? translatedUpdates : updates;

  return (
    <section className="updates-section">
      <div className="container">
        <motion.div
          className="updates-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="updates-title">{t('updates.title', 'Latest Updates')}</h2>
          <p className="updates-subtitle">{t('updates.subtitle', 'Stay up to date with the latest news and features')}</p>
        </motion.div>

        <div className="updates-grid">
          {displayUpdates.map((update, index) => (
            <motion.div
              key={update.id}
              className={`update-card ${update.type}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <div className="update-header">
                <div className="update-type">
                  {getUpdateIcon(update.type)}
                  <span className="update-type-label">{getUpdateTypeLabel(update.type)}</span>
                </div>
                <div className="update-date">
                  <FiClock className="clock-icon" />
                  <span>{formatDate(update.createdAt)}</span>
                </div>
              </div>

              <h3 className="update-title-text">{update.title}</h3>
              
              <div className="update-content">
                <p className={`update-text ${expandedUpdate === update.id ? 'expanded' : ''}`}>
                  {update.content}
                </p>
                
                {update.content.length > 150 && (
                  <button
                    className="update-toggle"
                    onClick={() => toggleExpanded(update.id)}
                  >
                    {expandedUpdate === update.id ? 
                      t('updates.showLess', 'Show less') : 
                      t('updates.showMore', 'Show more')
                    }
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Updates;
