'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiCompass } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { translateBatchWithServerApi } from '@/lib/browserTranslation';
import './HomeShowcase.css';

interface ShowcaseItem {
  id: string;
  title: string;
  content: string;
  label: string;
  isActive: boolean;
  priority: number;
}

interface ShowcaseConfig {
  title: string;
  subtitle: string;
  badge: string;
  marketingBadge: string;
  marketingTitle: string;
  marketingSubtitle: string;
  items: ShowcaseItem[];
}

function renderContentWithLinks(text: string): React.ReactNode {
  const urlRegex = /(https?:\/\/[^\s,)]+)/g;
  const parts = text.split(urlRegex);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    if (!urlRegex.test(part)) {
      // Trim trailing "For more details:" or similar before a WhatsApp link
      const cleaned = part.replace(/\s*For more details:\s*$/i, '').replace(/\s*for more details\s*$/i, '');
      return <React.Fragment key={i}>{cleaned}</React.Fragment>;
    }
    if (part.includes('wa.me')) {
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="whatsapp-link" title="Contact us on WhatsApp">
          <FaWhatsapp />
        </a>
      );
    }
    return (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
    );
  });
}

const HomeShowcase: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [config, setConfig] = useState<ShowcaseConfig | null>(null);
  const [translatedConfig, setTranslatedConfig] = useState<ShowcaseConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchShowcase = async () => {
      try {
        const response = await fetch('/api/homepage-showcase', { cache: 'no-store' });
        if (!response.ok) {
          throw new Error('Failed to load homepage section');
        }

        const data = await response.json();
        setConfig(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load homepage section');
      } finally {
        setLoading(false);
      }
    };

    fetchShowcase();
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const translateDynamicContent = async () => {
      if (!config) {
        setTranslatedConfig(null);
        return;
      }

      const targetLanguage = i18n.language?.split('-')[0]?.toLowerCase() || 'en';
      if (targetLanguage === 'en') {
        setTranslatedConfig(config);
        return;
      }

      const texts = [
        config.badge || '',
        config.title || '',
        config.subtitle || '',
        config.marketingBadge || '',
        config.marketingTitle || '',
        config.marketingSubtitle || '',
        ...config.items.flatMap((item) => [item.label || '', item.title || '', item.content || '']),
      ];

      const translated = await translateBatchWithServerApi(texts, targetLanguage, 'en');
      if (translated.length !== texts.length || isCancelled) return;

      let cursor = 0;
      const nextConfig: ShowcaseConfig = {
        ...config,
        badge: translated[cursor++] || config.badge,
        title: translated[cursor++] || config.title,
        subtitle: translated[cursor++] || config.subtitle,
        marketingBadge: translated[cursor++] || config.marketingBadge,
        marketingTitle: translated[cursor++] || config.marketingTitle,
        marketingSubtitle: translated[cursor++] || config.marketingSubtitle,
        items: config.items.map((item) => ({
          ...item,
          label: translated[cursor++] || item.label,
          title: translated[cursor++] || item.title,
          content: translated[cursor++] || item.content,
        })),
      };

      setTranslatedConfig(nextConfig);
    };

    translateDynamicContent();

    return () => {
      isCancelled = true;
    };
  }, [config, i18n.language]);

  if (loading) {
    return (
      <section className="home-showcase-section">
        <div className="container">
          <div className="home-showcase-loading">{t('homeShowcase.loading', 'Loading section...')}</div>
        </div>
      </section>
    );
  }

  if (error || !config) {
    return (
      <section className="home-showcase-section">
        <div className="container">
          <div className="home-showcase-error">{t('homeShowcase.error', 'This section is temporarily unavailable.')}</div>
        </div>
      </section>
    );
  }

  if (config.items.length === 0) {
    return null;
  }

  const displayConfig = translatedConfig || config;

  return (
    <section className="home-showcase-section">
      <div className="container">
        <motion.div
          className="home-showcase-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="home-showcase-badge">{displayConfig.badge}</span>
          <h1 className="home-showcase-title">{displayConfig.title}</h1>
          <p className="home-showcase-subtitle">{displayConfig.subtitle}</p>
        </motion.div>

        {displayConfig.marketingTitle && (
          <motion.div
            className="home-showcase-marketing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            {displayConfig.marketingBadge && (
              <span className="home-showcase-badge">{displayConfig.marketingBadge}</span>
            )}
            <h2 className="home-showcase-marketing-title">{displayConfig.marketingTitle}</h2>
            {displayConfig.marketingSubtitle && (
              <p className="home-showcase-subtitle">{displayConfig.marketingSubtitle}</p>
            )}
          </motion.div>
        )}

        <div className="home-showcase-grid">
          {displayConfig.items.map((item, index) => (
            <motion.article
              key={item.id}
              className="home-showcase-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
            >
              <div className="home-showcase-card-top">
                <span className="home-showcase-label">{item.label}</span>
                <FiCompass className="home-showcase-icon" />
              </div>
              <h2 className="home-showcase-card-title">{item.title}</h2>
              <p className="home-showcase-card-content">{renderContentWithLinks(item.content)}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeShowcase;
