'use client';

import React from 'react';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import { AuthProvider } from '@/contexts/AuthContext';
import './PolicyLayout.css';

const PolicyLayout = ({ children }) => {
  return (
    <AuthProvider>
      <div className="policy-layout">
        <Header />
        <main className="policy-main">
          {children}
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
};

export default PolicyLayout;
