import { useState, useEffect } from 'react';

// Define types for auth and wallet objects
interface User {
  userId: string;
}

interface AuthContext {
  user: User | null;
}

interface Wallet {
  id: number | string;
  user_id?: number;
  name: string;
  wallet_address: string;
  created_at: string;
  is_bff: number;
  isPinned?: boolean;
}

const useBFFWallets = (auth: AuthContext | null) => {
  console.log('[LOADED] useBFFWallets.js');
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const walletsPerPage = 10;

  useEffect(() => {
    const fetchWallets = async () => {
      try {
        setIsLoading(true);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const [externalResult, pinnedResult] = await Promise.allSettled([
          fetch('https://wallet.coinbff.com/balance/bff-wallets', {
            signal: controller.signal,
            headers: auth?.user ? {
              'Authorization': `Bearer ${auth.user.userId}`
            } : {}
          }),
          fetch('/api/bff-wallets'),
        ]);

        clearTimeout(timeoutId);

        let externalWallets: Wallet[] = [];
        let pinnedWallets: Wallet[] = [];

        if (externalResult.status === 'fulfilled') {
          const response = externalResult.value;
          if (!response.ok) {
            throw new Error(`Failed to fetch wallets: ${response.status} ${response.statusText}`);
          }

          const data = await response.json();
          if (!data.success || !Array.isArray(data.wallets)) {
            throw new Error('Failed to fetch wallets: API returned unsuccessful status');
          }

          externalWallets = data.wallets;
        }

        if (pinnedResult.status === 'fulfilled') {
          const response = pinnedResult.value;
          if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data)) {
              pinnedWallets = data.map((wallet) => ({
                id: wallet.id,
                user_id: 0,
                name: wallet.name,
                wallet_address: wallet.walletAddress,
                created_at: wallet.createdAt,
                is_bff: 1,
                isPinned: true,
              }));
            }
          }
        }

        const seenAddresses = new Set<string>();
        const mergedWallets = [...pinnedWallets, ...externalWallets].filter((wallet) => {
          const normalizedAddress = wallet.wallet_address.toLowerCase();
          if (seenAddresses.has(normalizedAddress)) {
            return false;
          }
          seenAddresses.add(normalizedAddress);
          return true;
        });

        if (mergedWallets.length === 0 && externalResult.status === 'rejected') {
          throw externalResult.reason;
        }

        setWallets(mergedWallets);
        setTotalPages(Math.ceil(mergedWallets.length / walletsPerPage) || 1);
        setError(null);
      } catch (err) {
        console.error('Error in BFF wallets component:', err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchWallets();
  }, [auth]); // Add auth as a dependency

  // Get current wallets for pagination
  const indexOfLastWallet = currentPage * walletsPerPage;
  const indexOfFirstWallet = indexOfLastWallet - walletsPerPage;
  const currentWallets = wallets.slice(indexOfFirstWallet, indexOfLastWallet);

  const handlePageChange = (pageNumber: number): void => {
    // Ensure page number is within valid range
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
      // Scroll to top of wallet list
      const walletContainer = document.querySelector('.bff-wallets-container');
      if (walletContainer) {
        walletContainer.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Helper function to truncate wallet addresses for display
  const truncateAddress = (address: string): string => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return {
    wallets: currentWallets,
    isLoading,
    error,
    currentPage,
    totalPages,
    handlePageChange,
    truncateAddress
  };
};

export default useBFFWallets;
