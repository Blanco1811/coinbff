'use client';

import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FaFacebookF, FaLinkedinIn, FaInstagram, FaTiktok, FaYoutube, FaXTwitter, FaEnvelope, FaWhatsapp } from 'react-icons/fa6';
import ShareButtons from '../ShareButtons/ShareButtons';
import { usePathname, useRouter } from 'next/navigation'; // Added imports
import { useAuth } from '../../contexts/AuthContext'; // Added AuthContext import
// Footer functionality integrated directly into component
import './Footer.css';

const Footer: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter(); // Added router
  const pathname = usePathname(); // Added pathname
  const { isAuthenticated } = useAuth(); // Get isAuthenticated state
  
  // Integrated Footer hook functionality
  const scrollToTop = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    if (pathname === '/' || pathname === '') {
      const element = document.getElementById(sectionId);
      if (element) {
        const offsetTop = element.offsetTop;
        window.scrollTo({
          top: offsetTop - 100, // Adjust for header height, consider making this a shared constant
          behavior: 'smooth'
        });
      }
    } else {
      router.push(`/#${sectionId}`);
    }
  }, [pathname, router]);

  const socialLinks = [
    { icon: <FaTiktok />, url: 'https://tiktok.com/@coinbff', color: '#000000' },
    { icon: <FaLinkedinIn />, url: 'https://www.linkedin.com/in/Coinbff', color: '#0A66C2' },
    { icon: <FaXTwitter />, url: 'https://x.com/coinbff?t=WW3pqBBHBVbjyJgBguwEuA&s=09', color: '#000000' },
    { icon: <FaInstagram />, url: 'https://www.instagram.com/coinbff?igsh=N2kyYzVjeWxvc3lu', color: '#E4405F' },
    { icon: <FaYoutube />, url: 'https://www.youtube.com/@coinbff', color: '#FF0000' },
    { icon: <FaFacebookF />, url: 'https://www.facebook.com/share/16SBbfx8vt/', color: '#1877F2' },
    { icon: <FaWhatsapp />, url: 'https://wa.me/972556888870', color: '#25D366' },
    { icon: <FaEnvelope />, url: 'mailto:info@coinbff.com', color: '#EA4335' }
  ];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-top">
            <div className="footer-logo">
              <span className="logo-coin">Coin</span>
              <span className="logo-bff">BFF</span>
            </div>
            
            <div className="footer-nav">
              <div className="footer-nav-column">
                <h3 className="footer-heading">{t('footer.links')}</h3>
                <ul className="footer-links">
                  <li><button onClick={() => scrollToSection('about')}>{t('nav.about')}</button></li>
                  <li><button onClick={() => scrollToSection('features')}>{t('nav.features')}</button></li>
                  <li><button onClick={() => scrollToSection('roadmap')}>{t('nav.roadmap')}</button></li>
                  {!isAuthenticated && <li><button onClick={() => scrollToSection('cta')}>{t('nav.joinNow')}</button></li>}
                </ul>
              </div>
              
              <div className="footer-nav-column">
                <h3 className="footer-heading">{t('footer.resources')}</h3>
                <ul className="footer-links">
                  <li><button onClick={() => router.push('/whitepaper')}>{t('footer.whitepaper')}</button></li>
                  <li><button onClick={() => router.push('/bff-wallets')}>{t('footer.bffWallets', 'BFF Wallets')}</button></li>
                  <li><a href="/faq">{t('footer.faqs')}</a></li>
                </ul>
              </div>
              
              <div className="footer-nav-column">
                <h3 className="footer-heading">{t('footer.legal')}</h3>
                <ul className="footer-links">
                  <li><a href="/policies/terms-of-service">{t('footer.terms')}</a></li>
                  <li><a href="/policies/privacy-policy">{t('footer.privacy')}</a></li>
                  <li><a href="/policies/cookie-policy">{t('footer.cookiePolicy')}</a></li>
                </ul>
              </div>
              
              <div className="footer-nav-column">
                <h3 className="footer-heading">{t('footer.connect')}</h3>
                <div className="footer-socials">
                  {socialLinks.map((link, index) => (
                    <motion.a
                      key={index}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-icon"
                      style={{ color: link.color, borderColor: `${link.color}33`, backgroundColor: `${link.color}15` }}
                      whileHover={{ scale: 1.2, y: -5, backgroundColor: link.color, color: '#ffffff' }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {link.icon}
                    </motion.a>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          <div className="footer-share-section">
            <ShareButtons
              url={typeof window !== 'undefined' ? window.location.origin : 'https://coinbff.com'}
              title="CoinBFF"
              description={t('hero.subtitle')}
              label={t('share.shareSite', 'Share CoinBFF')}
            />
          </div>

          <div className="footer-bottom">
            <p className="copyright">{t('footer.rights')}</p>
            <motion.button
              className="back-to-top"
              onClick={scrollToTop}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Back to top"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 15l-6-6-6 6"/>
              </svg>
            </motion.button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
