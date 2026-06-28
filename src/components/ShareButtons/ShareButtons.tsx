'use client';

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FaFacebookF, FaLinkedinIn, FaXTwitter, FaWhatsapp, FaEnvelope, FaLink } from 'react-icons/fa6';
import './ShareButtons.css';

interface ShareButtonsProps {
  url: string;
  title: string;
  description?: string;
  variant?: 'inline' | 'compact';
  label?: string;
}

const ShareButtons: React.FC<ShareButtonsProps> = ({ url, title, description = '', variant = 'inline', label }) => {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedDesc = encodeURIComponent(description);

  const shareLinks = [
    {
      name: 'Facebook',
      icon: <FaFacebookF />,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      color: '#1877F2',
    },
    {
      name: 'X',
      icon: <FaXTwitter />,
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      color: '#000000',
    },
    {
      name: 'LinkedIn',
      icon: <FaLinkedinIn />,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      color: '#0A66C2',
    },
    {
      name: 'WhatsApp',
      icon: <FaWhatsapp />,
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
      color: '#25D366',
    },
    {
      name: 'Email',
      icon: <FaEnvelope />,
      href: `mailto:?subject=${encodedTitle}&body=${encodedDesc ? encodedDesc + '%0A%0A' : ''}${encodedUrl}`,
      color: '#EA4335',
    },
  ];

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [url]);

  return (
    <div className={`share-buttons share-buttons--${variant}`}>
      {label && <span className="share-buttons__label">{label}</span>}
      <div className="share-buttons__icons">
        {shareLinks.map((link) => (
          <motion.a
            key={link.name}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="share-button"
            title={link.name}
            style={{
              '--share-color': link.color,
            } as React.CSSProperties}
            whileHover={{ scale: 1.15, y: -2 }}
            whileTap={{ scale: 0.9 }}
          >
            {link.icon}
          </motion.a>
        ))}
        <motion.button
          className={`share-button share-button--copy ${copied ? 'copied' : ''}`}
          onClick={handleCopyLink}
          title={copied ? 'Copied!' : 'Copy link'}
          style={{
            '--share-color': '#6B7280',
          } as React.CSSProperties}
          whileHover={{ scale: 1.15, y: -2 }}
          whileTap={{ scale: 0.9 }}
        >
          <FaLink />
          {copied && <span className="copy-tooltip">Copied!</span>}
        </motion.button>
      </div>
    </div>
  );
};

export default ShareButtons;
