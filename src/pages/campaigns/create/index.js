import React from 'react';
import dynamic from 'next/dynamic';

// Use dynamic import with SSR disabled for client-side only rendering
// This ensures that AuthProvider is only used on the client
const ClientSideCreateCampaign = dynamic(
  () => import('@/components/Campaigns/CampaignCreate/ClientCampaignCreate'),
  { 
    ssr: false,
    loading: () => (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p></p>
      </div>
    )
  }
);

const CreateCampaignPage = () => {
  // Use useState to check if we're on client side
  const [isClient, setIsClient] = React.useState(false);
  
  // Only run on client side to avoid SSR issues
  React.useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Only render the ClientSideCreateCampaign on the client side
  // This prevents "Cannot read properties of undefined (reading 'toUpperCase')" errors
  if (!isClient) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p></p>
      </div>
    );
  }
  
  // Only render on client side when all data is available
  return <ClientSideCreateCampaign />;
};

export default CreateCampaignPage;
