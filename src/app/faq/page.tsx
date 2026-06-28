import React from 'react';
import FAQ from '@/components/FAQ/FAQ';
import ClientWrapper from '@/app/client-wrapper';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ - CoinBFF',
  description: 'Frequently Asked Questions about CoinBFF.',
};

const FAQPage: React.FC = () => {
  return (
    <ClientWrapper>
      <Header />
      <main style={{ paddingTop: 'calc(var(--header-height, 80px) + 20px)', paddingBottom: '40px', minHeight: 'calc(100vh - var(--header-height, 80px) - var(--footer-height, 70px))' }}>
        <FAQ />
      </main>
      <Footer />
    </ClientWrapper>
  );
};

export default FAQPage;
