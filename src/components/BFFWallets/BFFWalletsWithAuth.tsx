import React from 'react';
import dynamic from 'next/dynamic';
import BFFWallets from './BFFWallets';
console.log('[LOADED] BFFWalletsWithAuth.tsx');
// Dynamically import AuthProvider with no SSR to prevent hydration issues
const AuthProvider = dynamic(
  () => import('../../contexts/AuthContext').then((mod) => mod.AuthProvider),
  { ssr: false }
);

const BFFWalletsWithAuth: React.FC = () => {
  return (
    <AuthProvider>
      <BFFWallets />
    </AuthProvider>
  );
};

export default BFFWalletsWithAuth;
