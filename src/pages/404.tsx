import React from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { Header, Footer } from '../components';

const styles = {
  notFoundContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '70vh',
    padding: '2rem',
    textAlign: 'center' as const
  },
  notFoundTitle: {
    fontSize: '8rem',
    fontWeight: 'bold',
    color: 'var(--primary-color, #0066cc)',
    margin: 0,
    lineHeight: 1
  },
  notFoundSubtitle: {
    fontSize: '2rem',
    margin: '1rem 0 2rem',
    color: 'var(--secondary-color, #333)'
  },
  notFoundText: {
    fontSize: '1.2rem',
    maxWidth: '600px',
    marginBottom: '2rem',
    lineHeight: 1.6
  },
  notFoundButton: {
    display: 'inline-block',
    backgroundColor: 'var(--primary-color, #0066cc)',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    textDecoration: 'none',
    fontWeight: 'bold',
    transition: 'background-color 0.3s ease'
  }
};

const NotFoundPage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Page Not Found | BFF Token</title>
        <meta name="description" content="The page you are looking for does not exist" />
      </Head>
      <Header />
      <div style={styles.notFoundContainer}>
        <h1 style={styles.notFoundTitle}>404</h1>
        <h2 style={styles.notFoundSubtitle}>Page Not Found</h2>
        <p style={styles.notFoundText}>
          The page you are looking for does not exist or has been moved.
        </p>
        <Link href="/">
          <a style={styles.notFoundButton}>Return to Home</a>
        </Link>
      </div>
      <Footer />
    </>
  );
};


export default NotFoundPage;
