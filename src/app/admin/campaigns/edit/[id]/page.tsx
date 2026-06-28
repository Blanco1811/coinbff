'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { AdminProvider, useAdmin } from '@/contexts/AdminContext';
import { Box, CircularProgress, Alert, Button } from '@mui/material';

// Dynamically import CampaignForm to avoid SSR issues
const CampaignForm = dynamic(
  () => import('@/components/Campaigns/CampaignForm/CampaignForm'),
  {
    ssr: false,
    loading: () => (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress size={50} />
      </Box>
    )
  }
);

function AdminCampaignEditContent() {
  const params = useParams();
  const router = useRouter();
  const { isAdmin, isLoading } = useAdmin();
  const campaignId = params?.id as string;

  // Redirect if not admin
  React.useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.push('/admin');
    }
  }, [isAdmin, isLoading, router]);

  // Show loading state while checking admin authentication
  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress size={50} />
      </Box>
    );
  }

  // Don't render if not admin
  if (!isAdmin) {
    return null;
  }

  // Validate campaign ID
  if (!campaignId) {
    return (
      <Box p={3}>
        <Alert severity="error" sx={{ mb: 2 }}>
          Invalid campaign ID
        </Alert>
        <Button variant="contained" onClick={() => router.push('/admin')}>
          Back to Admin
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8f9fa', pt: 3 }}>
      <Box sx={{ maxWidth: '1200px', mx: 'auto', px: 2 }}>
        <Box sx={{ mb: 2 }}>
          <Button
            variant="outlined"
            onClick={() => router.push('/admin')}
            sx={{ mb: 2 }}
          >
            ← Back to Admin Dashboard
          </Button>
        </Box>
        <CampaignForm campaignId={campaignId} isAdminMode={true} />
      </Box>
    </Box>
  );
}

export default function AdminCampaignEditPage() {
  return (
    <AdminProvider>
      <AdminCampaignEditContent />
    </AdminProvider>
  );
}
