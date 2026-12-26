import React from 'react';
import Header from './Header';
import Footer from './Footer';
import MemberRenewalBanner from './MemberRenewalBanner';
import DeveloperBanner from './DeveloperBanner';

export default function Layout({ children, showFooter = true }) {
  return (
    <div className="min-h-screen bg-cream font-sans text-text flex flex-col">
      <Header />
      <MemberRenewalBanner />
      <main className="flex-1 py-8 lg:py-12">
        <div className="container">
          {children}
          <DeveloperBanner />
        </div>
      </main>
      {showFooter && <Footer />}
    </div>
  );
}