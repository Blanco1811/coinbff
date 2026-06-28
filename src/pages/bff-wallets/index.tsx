import React from 'react';
import { GetServerSideProps } from 'next';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { Header, Footer } from '../../components';
import './styles.css';

// Dynamically import the BFFWallets component with no SSR to prevent hydration issues
const BFFWalletsWithAuth = dynamic(
  () => import('../../components/BFFWallets/BFFWalletsWithAuth').then(mod => mod.default),
  { 
    ssr: false, 
    loading: () => (
      <div className="bff-wallets-page-container">
        <div className="bff-wallets-page-loading">
          <div className="loading-spinner"></div>
          <p>Loading BFF Wallets...</p>
        </div>
      </div>
    )
  }
);

interface BFFWalletsPageProps {
  // No props needed but we define the interface for type safety
}

const BFFWalletsPage: React.FC<BFFWalletsPageProps> = () => {
  return (
    <>
      <Head>
        <title>BFF Wallets | BFF Token</title>
        <meta name="description" content="View wallets containing BFF tokens" />
      </Head>
      <Header />
      <div className="bff-wallets-page-container">
        <BFFWalletsWithAuth />
      </div>
      <Footer />
    </>
  );
};

// This ensures the page is always server-rendered and not statically generated
export const getServerSideProps: GetServerSideProps = async () => {
  return {
    props: {}, // Will be passed to the page component as props
  };
};

export default BFFWalletsPage;
