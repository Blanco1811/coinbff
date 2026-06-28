import React from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';

// Use dynamic import with SSR disabled for client-side only rendering
// This ensures that AuthProvider is only used on the client
const ClientSideEditCampaign = dynamic(
  () => import('@/components/Campaigns/CampaignEdit/ClientCampaignEdit'),
  { 
    ssr: false,
    loading: () => (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }
);

const EditCampaignPage = () => {
  const params = useParams();
  const id = params?.id;
  // Use useState to check if we're on client side
  const [isClient, setIsClient] = React.useState(false);
  
  // Only run on client side to avoid SSR issues
  React.useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Only render the client-side component when we're on the client
  // This prevents "Cannot read properties of undefined (reading 'toUpperCase')" errors
  if (!isClient || !id) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // Only render on client side when all data is available
  return <ClientSideEditCampaign campaignId={id} />;
};

export default EditCampaignPage;
