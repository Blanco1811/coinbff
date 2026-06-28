import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export const useCampaignForm = (campaignId = null, isAdminMode = false) => {
  const router = useRouter();
  const isEditMode = !!campaignId;

  // Get admin password from sessionStorage if in admin mode
  const getAdminHeaders = useCallback(() => {
    if (!isAdminMode) return {};

    const adminPassword = typeof window !== 'undefined'
      ? sessionStorage.getItem('adminPassword')
      : null;

    return adminPassword
      ? { 'X-Admin-Password': adminPassword }
      : {};
  }, [isAdminMode]);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    shortDescription: '',
    longDescription: '',
    financialGoal: '',
    currency: 'ILS',
    autoCompleteOnGoal: false,
    startDate: formatDate(new Date()),
    endDate: formatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)), // Default: 30 days from now
    mainImage: '',
    videoUrl: '',
    paymentUrl: '',
    mosadID: '',
    apiValid: '',
    allowDonorMessages: true,
    allowAnonymousDonations: true,
    showDonationsPublicly: true,
    rewards: [],
  });
  
  // UI states
  const [loading, setLoading] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [fakeDonations, setFakeDonations] = useState([]);

  // Load campaign data if in edit mode
  useEffect(() => {
    const fetchCampaignData = async () => {
      if (!campaignId) return;
      
      try {
        setLoading(true);
        const adminHeaders = getAdminHeaders();
        const response = await fetch(`/api/campaigns/${campaignId}`, {
          headers: {
            ...adminHeaders
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch campaign data');
        }
        
        const campaignData = await response.json();
        
        // Format dates for form inputs
        const formattedData = {
          ...campaignData,
          startDate: formatDate(new Date(campaignData.startDate)),
          endDate: formatDate(new Date(campaignData.endDate)),
          mosadID: campaignData.mosadID || '',
          apiValid: campaignData.apiValid || '',
        };
        
        setFormData(formattedData);

        // Load rewards if in edit mode
        if (campaignId) {
          try {
            const rewardsResponse = await fetch(`/api/campaigns/${campaignId}/rewards`, {
              headers: {
                ...adminHeaders
              }
            });
            if (rewardsResponse.ok) {
              const rewardsData = await rewardsResponse.json();
              setFormData(prev => ({
                ...prev,
                rewards: Array.isArray(rewardsData.rewards) ? rewardsData.rewards : []
              }));
            }
          } catch (rewardsError) {
            console.error('Error fetching campaign rewards:', rewardsError);
            // Don't fail if rewards can't be loaded
          }

          // Load fake donations
          try {
            const fakeDonationsResponse = await fetch(`/api/campaigns/${campaignId}/fake-donations`, {
              headers: {
                ...adminHeaders
              }
            });
            if (fakeDonationsResponse.ok) {
              const fakeDonationsData = await fakeDonationsResponse.json();
              console.log('Loaded fake donations:', fakeDonationsData);
              setFakeDonations(Array.isArray(fakeDonationsData.donations) ? fakeDonationsData.donations : []);
            } else {
              console.log('Fake donations response not OK:', fakeDonationsResponse.status);
            }
          } catch (fakeDonationsError) {
            console.error('Error fetching fake donations:', fakeDonationsError);
            // Don't fail if fake donations can't be loaded
          }
        }
      } catch (error) {
        console.error('Error fetching campaign:', error);
        // Handle error state
      } finally {
        setLoading(false);
      }
    };

    fetchCampaignData();
  }, [campaignId, getAdminHeaders]);

  // Validate form
  const validateForm = useCallback(() => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Campaign name is required';
    }
    
    if (!formData.shortDescription.trim()) {
      newErrors.shortDescription = 'Short description is required';
    }
    
    if (!formData.longDescription.trim()) {
      newErrors.longDescription = 'Full description is required';
    }
    
    if (!formData.financialGoal || isNaN(formData.financialGoal) || parseFloat(formData.financialGoal) <= 0) {
      newErrors.financialGoal = 'Please enter a valid financial goal';
    }
    
    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }
    
    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }
    
    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      newErrors.endDate = 'End date must be after start date';
    }
    
    if (!formData.mainImage) {
      newErrors.mainImage = 'Main image is required';
    }
    
    if (formData.videoUrl && !isValidUrl(formData.videoUrl)) {
      newErrors.videoUrl = 'Please enter a valid URL';
    }
    
    if (!formData.paymentUrl || !isValidUrl(formData.paymentUrl)) {
      newErrors.paymentUrl = 'Please enter a valid payment URL';
    }
    
    if (formData.mosadID) {
      const digitsOnly = formData.mosadID.replace(/[^0-9]/g, '');
      if (!digitsOnly) {
        newErrors.mosadID = 'Mosad ID must contain only numbers';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  // Handle form submission
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Prepare the data
      const sanitizedMosadID = formData.mosadID ? formData.mosadID.replace(/[^0-9]/g, '') : '';
      const sanitizedApiValid = formData.apiValid ? formData.apiValid.trim() : '';

      const dataToSubmit = {
        ...formData,
        mosadID: sanitizedMosadID || null,
        apiValid: sanitizedApiValid || null,
        financialGoal: parseFloat(formData.financialGoal),
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
      };
      
      const url = isEditMode 
        ? `/api/campaigns/${campaignId}` 
        : '/api/campaigns';
      
      const method = isEditMode ? 'PUT' : 'POST';
      
      const adminHeaders = getAdminHeaders();
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...adminHeaders
        },
        body: JSON.stringify(dataToSubmit),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to ${isEditMode ? 'update' : 'create'} campaign`);
      }

      const result = await response.json();
      const finalCampaignId = isEditMode ? campaignId : result.id;

      // Save rewards if there are any
      if (formData.rewards && Array.isArray(formData.rewards) && formData.rewards.length > 0) {
        try {
          const adminHeaders = getAdminHeaders();
          const rewardsResponse = await fetch(`/api/campaigns/${finalCampaignId}/rewards`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...adminHeaders
            },
            body: JSON.stringify({
              rewards: formData.rewards
            }),
          });

          if (!rewardsResponse.ok) {
            console.error('Failed to save rewards, but campaign was saved successfully');
          }
        } catch (rewardsError) {
          console.error('Error saving rewards:', rewardsError);
          // Don't fail the entire operation if rewards saving fails
        }
      }

      // Redirect based on mode
      if (isAdminMode) {
        router.push('/admin');
      } else {
        router.push('/campaigns/manage');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setErrors({ submit: error.message });
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, validateForm, isEditMode, campaignId, router, isAdminMode, getAdminHeaders]);

  // Handle cancel button
  const handleCancel = useCallback(() => {
    if (isAdminMode) {
      router.push('/admin');
    } else {
      router.push('/campaigns/manage');
    }
  }, [router, isAdminMode]);

  // Rewards management functions
  const addReward = useCallback(() => {
    const newReward = {
      id: Date.now().toString(),
      title: '',
      description: '',
      amount: '',
      imageUrl: '',
      isUnlimited: true,
      maxQuantity: ''
    };

    setFormData(prev => ({
      ...prev,
      rewards: [...prev.rewards, newReward]
    }));
  }, []);

  const updateReward = useCallback((rewardId, field, value) => {
    setFormData(prev => ({
      ...prev,
      rewards: prev.rewards.map(reward =>
        reward.id === rewardId
          ? { ...reward, [field]: value }
          : reward
      )
    }));
  }, []);

  const removeReward = useCallback((rewardId) => {
    setFormData(prev => ({
      ...prev,
      rewards: prev.rewards.filter(reward => reward.id !== rewardId)
    }));
  }, []);

  // Fake donations management functions
  const addFakeDonation = useCallback(async (donationData) => {
    if (!campaignId) {
      console.error('Cannot add fake donation: campaign not saved yet');
      return;
    }

    try {
      const adminHeaders = getAdminHeaders();
      const response = await fetch(`/api/campaigns/${campaignId}/fake-donations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...adminHeaders
        },
        body: JSON.stringify(donationData),
      });

      if (!response.ok) {
        throw new Error('Failed to add fake donation');
      }

      const result = await response.json();
      setFakeDonations(prev => [result.donation, ...prev]);
      return result.donation;
    } catch (error) {
      console.error('Error adding fake donation:', error);
      throw error;
    }
  }, [campaignId, getAdminHeaders]);

  const removeFakeDonation = useCallback(async (donationId) => {
    if (!campaignId) return;

    try {
      const adminHeaders = getAdminHeaders();
      const response = await fetch(`/api/campaigns/${campaignId}/fake-donations?donationId=${donationId}`, {
        method: 'DELETE',
        headers: {
          ...adminHeaders
        }
      });

      if (!response.ok) {
        throw new Error('Failed to remove fake donation');
      }

      setFakeDonations(prev => prev.filter(donation => donation.id !== donationId));
    } catch (error) {
      console.error('Error removing fake donation:', error);
      throw error;
    }
  }, [campaignId, getAdminHeaders]);

  // Helper functions
  function formatDate(date) {
    return date.toISOString().split('T')[0];
  }
  
  function isValidUrl(string) {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  }

  return {
    formData,
    setFormData,
    errors,
    loading,
    isSubmitting,
    handleSubmit,
    handleCancel,
    addReward,
    updateReward,
    removeReward,
    fakeDonations,
    addFakeDonation,
    removeFakeDonation,
  };
};

