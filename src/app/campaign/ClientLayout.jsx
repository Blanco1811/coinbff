'use client';

import Header from '@/components/Header/Header';

export default function ClientLayout({ children }) {
  return (
    <>
      <Header />
      <main className="campaign-layout-main-content">
        {children}
      </main>
    </>
  );
}
