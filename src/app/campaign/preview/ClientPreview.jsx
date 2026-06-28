'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiCalendar, FiDollarSign, FiUser, FiMessageSquare } from 'react-icons/fi';
import '../[campaignName]/CampaignPage.css';

const ClientPreview = ({ searchParams }) => {
  const [colorPalette, setColorPalette] = useState({
    primary: '#2ea7ff',
    secondary: '#0f172a',
    accent: '#2ea7ff',
    background: '#ffffff',
    text: '#0f172a'
  });

  // Parse colors from URL parameters
  useEffect(() => {
    if (searchParams?.colors) {
      try {
        const parsedColors = JSON.parse(searchParams.colors);
        setColorPalette(parsedColors);
      } catch (e) {
        console.error('Invalid colors in URL:', e);
      }
    }
  }, [searchParams]);

  // Apply color palette to root variables
  useEffect(() => {
    document.documentElement.style.setProperty('--primary-color', colorPalette.primary);
    document.documentElement.style.setProperty('--secondary-color', colorPalette.secondary);
    document.documentElement.style.setProperty('--accent-color', colorPalette.accent);
    document.documentElement.style.setProperty('--background-color', colorPalette.background);
    document.documentElement.style.setProperty('--text-color', colorPalette.text);

    return () => {
      // Reset variables when component unmounts
      document.documentElement.style.removeProperty('--primary-color');
      document.documentElement.style.removeProperty('--secondary-color');
      document.documentElement.style.removeProperty('--accent-color');
      document.documentElement.style.removeProperty('--background-color');
      document.documentElement.style.removeProperty('--text-color');
    };
  }, [colorPalette]);

  // Mock campaign data for preview
  const mockCampaign = {
    name: "Sample Campaign",
    shortDescription: "This is a sample campaign to preview your color choices",
    longDescription: `This is a preview of how your campaign will look with your chosen colors.
    
This is a longer description that shows how the text color will appear in the main content area. You can see how the different colors work together to create an appealing design for your campaign page.

Your chosen colors will be applied to all the various elements including headers, buttons, progress bars, and text content.`,
    financialGoal: 50000,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    mainImage: "/api/placeholder/800/400"
  };

  const progress = 67;
  const raisedAmount = 33500;

  // Format dates
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="campaign-page-container">
      <div className="campaign-hero" style={{ backgroundColor: colorPalette.background }}>
        <div className="campaign-header">
          <h1 className="campaign-title">{mockCampaign.name}</h1>
          <p className="campaign-subtitle">{mockCampaign.shortDescription}</p>
        </div>
        
        <div className="campaign-header-image">
          <div 
            style={{
              width: '100%',
              height: '400px',
              backgroundColor: colorPalette.background,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '12px',
              color: colorPalette.text,
              fontSize: '1.2rem'
            }}
          >
            Sample Campaign Image
          </div>
        </div>
      </div>
      
      <div className="campaign-content">
        <div className="campaign-main">
          <div className="campaign-section">
            <div className="campaign-description">
              <h2>About This Campaign</h2>
              {mockCampaign.longDescription.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="campaign-sidebar">
          <div className="campaign-progress-card" style={{ borderColor: colorPalette.accent }}>
            <h3>Campaign Progress</h3>
            
            <div className="campaign-goal">
              <FiDollarSign />
              <span>Goal: ₪{mockCampaign.financialGoal.toLocaleString()}</span>
            </div>
            
            <div className="progress-container">
              <div 
                className="progress-bar" 
                style={{ 
                  width: `${progress}%`, 
                  backgroundColor: colorPalette.accent 
                }}
              ></div>
            </div>
            
            <div className="progress-stats">
              <span className="progress-percentage">{progress}%</span>
              <span className="amount-raised">
                ₪{raisedAmount.toLocaleString()} raised
              </span>
            </div>

            <motion.button
              className="donate-button"
              style={{ backgroundColor: colorPalette.secondary }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Donate Now
            </motion.button>
          </div>

          <div className="campaign-info-card">
            <div className="campaign-dates">
              <div className="date-item">
                <FiCalendar />
                <div>
                  <span className="date-label">Start Date:</span>
                  <span className="date-value">{formatDate(mockCampaign.startDate)}</span>
                </div>
              </div>
              <div className="date-item">
                <FiCalendar />
                <div>
                  <span className="date-label">End Date:</span>
                  <span className="date-value">{formatDate(mockCampaign.endDate)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="recent-donations-card">
            <h3>Recent Donations</h3>
            <div className="donations-list">
              <div className="donation-item">
                <div className="donor-info">
                  <FiUser />
                  <span className="donor-name">Anonymous Donor</span>
                </div>
                <span className="donation-amount">₪500</span>
                <div className="donation-date">Jan 15, 2025</div>
                <div className="donation-message">
                  <FiMessageSquare />
                  <span>Good luck with your campaign!</span>
                </div>
              </div>
              <div className="donation-item">
                <div className="donor-info">
                  <FiUser />
                  <span className="donor-name">John Doe</span>
                </div>
                <span className="donation-amount">₪250</span>
                <div className="donation-date">Jan 14, 2025</div>
              </div>
              <div className="donation-item">
                <div className="donor-info">
                  <FiUser />
                  <span className="donor-name">Sarah Smith</span>
                </div>
                <span className="donation-amount">₪1000</span>
                <div className="donation-date">Jan 13, 2025</div>
                <div className="donation-message">
                  <FiMessageSquare />
                  <span>Supporting this great cause!</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientPreview;
