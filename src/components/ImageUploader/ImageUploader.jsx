'use client';

import React from 'react';
import { FiUpload, FiTrash, FiImage, FiAlertCircle } from 'react-icons/fi';
import { useImageUploader } from './useImageUploader';
import './ImageUploader.css';

const ImageUploader = ({ 
  value, 
  onChange, 
  required = false, 
  label, 
  helpText,
  error 
}) => {
  const { 
    fileInputRef,
    preview,
    isUploading,
    uploadError,
    handleFileSelect,
    handleBrowseClick,
    handleRemoveImage
  } = useImageUploader(value, onChange);

  const hasError = error || uploadError;

  return (
    <div className="image-uploader">
      <label className="upload-label">
        {label && <span>{label}{required && '*'}</span>}
      </label>
      
      <div className={`upload-container ${hasError ? 'error' : ''}`}>
        {preview ? (
          <div className="preview-container">
            <img src={preview} alt="Preview" className="image-preview" />
            <button 
              type="button" 
              className="remove-button" 
              onClick={handleRemoveImage}
              aria-label="Remove image"
            >
              <FiTrash />
            </button>
          </div>
        ) : (
          <div 
            className="upload-box"
            onClick={handleBrowseClick}
          >
            {isUploading ? (
              <div className="uploading">
                <div className="spinner"></div>
                <span>Uploading...</span>
              </div>
            ) : (
              <>
                <FiImage className="upload-icon" />
                <span className="upload-text">Click to upload an image</span>
                <span className="upload-hint">JPG, PNG, GIF up to 10MB</span>
              </>
            )}
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
      </div>
      
      {helpText && !hasError && (
        <div className="help-text">{helpText}</div>
      )}
      
      {hasError && (
        <div className="error-message">
          <FiAlertCircle /> {hasError}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
