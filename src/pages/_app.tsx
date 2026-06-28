import React from 'react';
import Head from 'next/head';
import LanguageProvider from '@/components/LanguageProvider/LanguageProvider';
import { AuthProvider } from '@/contexts/AuthContext';
import { AppProps } from 'next/app';
import '../app/globals.css';


function MyApp({ Component, pageProps }: AppProps) {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Head>
          <link rel="icon" href="/favicon.png" />
        </Head>
        <Component {...pageProps} />
      </AuthProvider>
    </LanguageProvider>
  );
}

export default MyApp;
