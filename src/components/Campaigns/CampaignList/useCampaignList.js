import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export const useCampaignList = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const router = useRouter();

  // Fetch campaigns
  const fetchCampaigns = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // In a real implementation, this would be an API call to your backend
      const response = await fetch('/api/campaigns');
      
      if (!response.ok) {
        throw new Error('Failed to fetch campaigns');
      }
      
      const data = await response.json();
      setCampaigns(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching campaigns:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load campaigns on component mount
  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  // Create new campaign
  const handleCreateCampaign = useCallback(() => {
    router.push('/campaigns/create');
  }, [router]);

  // Edit campaign
  const handleEditCampaign = useCallback((campaignId) => {
    router.push(`/campaigns/edit/${campaignId}`);
  }, [router]);

  // Delete campaign
  const handleDeleteCampaign = useCallback(async (campaignId) => {
    try {
      setLoading(true);
      
      // In a real implementation, this would be an API call to your backend
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete campaign');
      }
      
      // Remove the deleted campaign from the state
      setCampaigns(prevCampaigns => 
        prevCampaigns.filter(campaign => campaign.id !== campaignId)
      );
      
      // Close the confirmation dialog
      setConfirmDelete(null);
    } catch (err) {
      setError(err.message);
      console.error('Error deleting campaign:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    campaigns,
    loading,
    error,
    handleCreateCampaign,
    handleEditCampaign,
    handleDeleteCampaign,
    confirmDelete,
    setConfirmDelete,
    refreshCampaigns: fetchCampaigns
  };
};
