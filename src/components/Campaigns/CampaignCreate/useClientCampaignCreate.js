import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export const useClientCampaignCreate = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Once the auth state is resolved, update our loading state
    if (!authLoading) {
      setIsLoading(false);
    }
  }, [authLoading]);

  const redirectToHome = useCallback(() => {
    router.push('/');
  }, [router]);

  return {
    isAuthenticated,
    isLoading,
    redirectToHome
  };
};
