import { useState, useRef, useEffect } from 'react';

export const useImageUploader = (initialValue, onChange) => {
  const [preview, setPreview] = useState(initialValue || '');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  // Set preview when initialValue changes (e.g., when form data is loaded)
  useEffect(() => {
    if (initialValue) {
      setPreview(initialValue);
    }
  }, [initialValue]);

  const handleBrowseClick = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Clear previous errors
    setUploadError('');

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setUploadError('File size must be less than 10MB');
      return;
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setUploadError('File must be a valid image (JPG, PNG, GIF, WebP)');
      return;
    }

    try {
      setIsUploading(true);

      // Use client-side file preview immediately while uploading
      const localPreviewUrl = URL.createObjectURL(file);
      setPreview(localPreviewUrl);

      // Create FormData
      const formData = new FormData();
      formData.append('image', file);

      // Upload the image
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let errorMsg = 'Error uploading image';
        try {
          const errorData = await response.json();
          errorMsg = errorData.error || errorMsg;
        } catch (e) {
          console.error('Error parsing error response:', e);
          errorMsg = `Error: ${response.status} ${response.statusText}`;
        }
        throw new Error(errorMsg);
      }
      
      const data = await response.json();
      if (!data.url) {
        throw new Error('Invalid response from server - no URL returned');
      }
      
      // Update with server URL
      setPreview(data.url);
      // Call the onChange handler with the server URL
      onChange({ target: { name: 'mainImage', value: data.url } });
      
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error.message || 'Failed to upload image');
      // Clear the preview on error since upload failed
      setPreview('');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setPreview('');
    onChange({ target: { name: 'mainImage', value: '' } });
  };

  return {
    fileInputRef,
    preview,
    isUploading,
    uploadError,
    handleFileSelect,
    handleBrowseClick,
    handleRemoveImage
  };
};
