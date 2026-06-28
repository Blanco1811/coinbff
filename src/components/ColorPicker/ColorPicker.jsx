'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import './ColorPicker.css';

const DEFAULT_COLORS = {
  primary: '#007bff',    // Header background
  secondary: '#6c757d',  // Button backgrounds  
  accent: '#28a745',     // Progress bars and highlights
  background: '#ffffff', // Page background
  text: '#212529'        // Main text color
};

const COLOR_DESCRIPTIONS = {
  primary: 'campaigns.colorDescriptions.primary',     // "צבע הכותרת והחלק העליון"
  secondary: 'campaigns.colorDescriptions.secondary', // "צבע רקע הלחצנים"
  accent: 'campaigns.colorDescriptions.accent',       // "צבע פסי התקדמות וגבולות"
  background: 'campaigns.colorDescriptions.background', // "צבע רקע הדף"
  text: 'campaigns.colorDescriptions.text'            // "צבע הטקסט הראשי"
};

const ColorPicker = ({ value, onChange, error, campaignId }) => {
  const { t } = useTranslation();
  const [colors, setColors] = useState(DEFAULT_COLORS);
  const [previewMode, setPreviewMode] = useState('desktop'); // desktop, tablet, mobile
  const isInternalChange = useRef(false);
  const initializedRef = useRef(false);

  // Parse initial value if provided or generate random colors
  useEffect(() => {
    // Skip if this is an internal update
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }

    if (value) {
      try {
        const parsedColors = JSON.parse(value);
        setColors({ ...DEFAULT_COLORS, ...parsedColors });
      } catch (e) {
        console.error('Invalid JSON in color palette:', e);
      }
    } else if (!initializedRef.current) {
      // Only generate random colors once on first load
      generateRandomColors();
      initializedRef.current = true;
    }
  }, [value]);

  // Update parent form when colors change, but only for internal changes
  const updateParent = (newColors) => {
    isInternalChange.current = true;
    const colorString = JSON.stringify(newColors, null, 2);
    onChange({ target: { name: 'colorPalette', value: colorString } });
  };

  const handleColorChange = (colorKey, newValue) => {
    const newColors = {
      ...colors,
      [colorKey]: newValue
    };
    setColors(newColors);
    updateParent(newColors);
  };

  const generateRandomColors = () => {
    const newColors = {};
    Object.keys(colors).forEach(key => {
      newColors[key] = getRandomColor();
    });
    setColors(newColors);
    updateParent(newColors);
  };

  const getRandomColor = () => {
    return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  };

  // Get preview dimensions based on selected mode
  const getPreviewDimensions = () => {
    switch (previewMode) {
      case 'mobile':
        return { width: '375px', height: '667px' };
      case 'tablet':
        return { width: '768px', height: '1024px' };
      case 'desktop':
      default:
        return { width: '1200px', height: '800px' };
    }
  };

  // Generate preview URL with color parameters - use generic preview
  const getPreviewUrl = () => {
    const baseUrl = '/campaign/preview';
    const colorParams = new URLSearchParams({
      colors: JSON.stringify(colors)
    });
    return `${baseUrl}?${colorParams.toString()}`;
  };

  return (
    <div className="color-picker-container">
      <div className="color-swatches">
        {Object.entries(colors).map(([colorKey, colorValue]) => (
          <div key={colorKey} className="color-swatch-item">
            <div className="color-label">
              <span>{t(`campaigns.colors.${colorKey}`, colorKey)}</span>
              <span className="color-description">
                {t(COLOR_DESCRIPTIONS[colorKey], `Used for ${colorKey} elements`)}
              </span>
            </div>
            <div className="color-input-group">
              <input
                type="color"
                value={colorValue}
                onChange={(e) => handleColorChange(colorKey, e.target.value)}
                className="color-input"
              />
              <input
                type="text"
                value={colorValue}
                onChange={(e) => handleColorChange(colorKey, e.target.value)}
                className="color-text-input"
              />
            </div>
          </div>
        ))}
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="color-picker-header">
        <button 
          type="button" 
          className="generate-colors-btn"
          onClick={generateRandomColors}
        >
          {t('campaigns.generateRandomColors', 'Generate Random Colors')}
        </button>
      </div>
      
      <div className="color-preview">
        <div className="preview-header">
          <h4>{t('campaigns.colorPreview', 'Preview')}</h4>
          <div className="preview-controls">
            <div className="preview-mode-buttons">
              <button
                type="button"
                className={`preview-mode-btn ${previewMode === 'mobile' ? 'active' : ''}`}
                onClick={() => setPreviewMode('mobile')}
              >
                📱 {t('campaigns.mobile', 'Mobile')}
              </button>
              <button
                type="button"
                className={`preview-mode-btn ${previewMode === 'tablet' ? 'active' : ''}`}
                onClick={() => setPreviewMode('tablet')}
              >
                📱 {t('campaigns.tablet', 'Tablet')}
              </button>
              <button
                type="button"
                className={`preview-mode-btn ${previewMode === 'desktop' ? 'active' : ''}`}
                onClick={() => setPreviewMode('desktop')}
              >
                🖥️ {t('campaigns.desktop', 'Desktop')}
              </button>
            </div>
          </div>
        </div>
        
        <div className="iframe-preview-container">
          <div 
            className="iframe-preview-frame"
            style={getPreviewDimensions()}
          >
            <iframe
              src={getPreviewUrl()}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
                borderRadius: '8px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
              }}
              title={t('campaigns.campaignPreview', 'Campaign Preview')}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;