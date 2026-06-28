'use client';

import { useState, useEffect } from 'react';

export const useCampaignManagementWithAuth = () => {
  // Start with isReady=false to avoid any client/server hydration mismatches
  const [isReady, setIsReady] = useState(false);

  // Only set ready state on client-side to prevent hydration issues
  useEffect(() => {
    // Short timeout helps ensure consistent rendering
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 10);
    
    return () => clearTimeout(timer);
  }, []);

  return {
    isReady
  };
};

export default useCampaignManagementWithAuth;
