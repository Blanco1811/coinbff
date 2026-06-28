import React from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { Header, Footer } from '../../components';
import './styles.css';

const TermsOfServicePage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Terms of Service | BFF Token</title>
        <meta name="description" content="BFF Token Terms of Service" />
      </Head>
      <Header />
      <div className="policy-container">
        <h1 className="policy-title">Terms of Service</h1>
        <div className="policy-content">
          <section className="policy-section">
            <h2>1. Introduction</h2>
            <p>
              Welcome to BFF Token. These Terms of Service govern your use of our website and services. 
              By accessing or using our services, you agree to be bound by these terms.
            </p>
          </section>
          
          <section className="policy-section">
            <h2>2. Use of Services</h2>
            <p>
              Our services are provided for informational purposes only. We do not guarantee the accuracy 
              or completeness of any information on our site and are not responsible for any errors or omissions.
            </p>
          </section>
          
          <section className="policy-section">
            <h2>3. User Accounts</h2>
            <p>
              When you create an account with us, you must provide accurate and complete information. 
              You are responsible for safeguarding your account and for all activities that occur under your account.
            </p>
          </section>
          
          <section className="policy-section">
            <h2>4. Cryptocurrency Risks</h2>
            <p>
              Cryptocurrency investments involve significant risk. The value of cryptocurrencies can be volatile, 
              and investments may result in loss of capital. You should not invest more than you can afford to lose.
            </p>
          </section>
          
          <section className="policy-section">
            <h2>5. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, we shall not be liable for any indirect, incidental, 
              special, consequential, or punitive damages resulting from your use of or inability to use our services.
            </p>
          </section>
          
          <section className="policy-section">
            <h2>6. Changes to Terms</h2>
            <p>
              We reserve the right to modify these terms at any time. We will provide notice of significant changes 
              by posting the new terms on our website. Your continued use of our services constitutes acceptance of the updated terms.
            </p>
          </section>
          
          <section className="policy-section">
            <h2>7. Contact Information</h2>
            <p>
              If you have any questions about these Terms of Service, please contact us at support@bfftoken.com.
            </p>
          </section>
        </div>
      </div>
      <Footer />
    </>
  );
};

// This ensures the page is always server-rendered and not statically generated
export const getServerSideProps = async () => {
  return {
    props: {}, // Will be passed to the page component as props
  };
};

export default TermsOfServicePage;
