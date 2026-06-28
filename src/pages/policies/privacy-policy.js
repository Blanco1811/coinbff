import React from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import './page-wrapper.css';

// Use dynamic import with SSR disabled for client-side only components
const PrivacyPolicyComponent = dynamic(
  () => import('@/components/Policies/PrivacyPolicy/PrivacyPolicy'),
  { ssr: false }
);

const PrivacyPolicyPage = () => {
  const [isClient, setIsClient] = React.useState(false);
  
  // Only run on client side to avoid SSR issues
  React.useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Only render on client side
  if (!isClient) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Header />
      <PrivacyPolicyComponent />
      <Footer />
    </div>
  );
};

export default PrivacyPolicyPage;
