import React from 'react';

export default function TermsAndConditions() {
  return (
    <div className="max-w-3xl mx-auto p-8 bg-white shadow-lg rounded-xl">
      <div className="border-b border-border pb-8 mb-8">
        <h1 className="text-3xl font-serif font-bold text-primary mb-6">
          Terms of Service
        </h1>
        <p>
          <strong>Last updated: December 25, 2026</strong>
        </p>
      </div>

      <div className="prose max-w-none text-text/80">
        <h2 className="text-2xl font-serif font-bold text-primary mb-4">1. Acceptance of Terms</h2>
        <p>
          By accessing and using the Brahman Seva Samaj Matrimony platform
          (the "Service"), you agree to be bound by these Terms of Service,
          all applicable laws and regulations, and agree that you are
          responsible for compliance with any applicable local laws. If you
          do not agree with any of these terms, you are prohibited from
          using or accessing this Site. The materials contained in this
          website are protected by applicable copyright laws.
        </p>

        <h2 className="text-2xl font-serif font-bold text-primary mb-4">2. Use License</h2>
        <ol className="list-decimal list-inside space-y-2 text-text/80">
          <li>
            Permission is granted to temporarily download one copy of the
            materials (information or software) on the Brahman Seva Samaj
            website for personal, non-commercial transitory viewing only. This
            is the grant of a license, not a transfer of title, and under this
            license you may not: modify or copy the materials; use the materials
            for any commercial purpose, or any public display (commercial or
            non-commercial); attempt to reverse engineer any software
            contained on the Brahman Seva Samaj website; remove any copyright
            or other proprietary notations from the materials; or transfer the
            materials to another person or "mirror" the materials on any other
            server.
          </li>
        </ol>

        <h2 className="text-2xl font-serif font-bold text-primary mb-4">3. Disclaimer</h2>
        <p>
          <strong>We will not be liable for the candidate that you choose and
          background verification you will have to do on your own.</strong> The
          Brahman Seva Samaj platform provides a matching service only; we do
          not verify the accuracy of user-submitted information, nor do we
          guarantee the suitability of any candidate. Users are strongly
          encouraged to conduct their own background checks, verify
          credentials, and exercise due diligence before entering into any
          relationship. The platform is not responsible for any decisions
          made based on profile information, communications, or meetings
          arranged through the Service.
        </p>

        <h2 className="text-2xl font-serif font-bold text-primary mb-4">4. User Responsibilities</h2>
        <ol className="list-decimal list-inside space-y-2 text-text/80">
          <li>
            You are responsible for maintaining the confidentiality of your
            account password and for any activities conducted under your
            account.
          </li>
          <li>
            You must be at least 18 years old to register and use the
            Service.
          </li>
          <li>
            You agree not to use the Service for any illegal or unauthorized
            purpose.
          </li>
          <li>
            You must not transmit any viruses, trojans, worms, time bombs,
            or other material of a destructive or malicious nature.
          </li>
        </ol>

        <h2 className="text-2xl font-serif font-bold text-primary mb-4">5. Links to Third-Party Websites</h2>
        <p>
          The Service may contain links to third-party websites or services
          that are not owned or controlled by Brahman Seva Samaj. Brahman
          Seva Samaj has no control over, and assumes no responsibility for,
          the content, privacy policies, or practices of any third-party
          websites or services. You further acknowledge and agree that Brahman
          Seva Samaj shall not be responsible or liable, directly or
          indirectly, for any damage or loss caused or alleged to be caused
          by use of or reliance on any such content, goods, or services
          available on or through any such websites or services.
        </p>

        <h2 className="text-2xl font-serif font-bold text-primary mb-4">6. Termination</h2>
        <p>
          Brahman Seva Samaj may terminate your access to the Service
          immediately, without prior notice, for any reason whatsoever,
          including, without limitation, if you breach the Terms. Upon
          termination, your right to use the Service will immediately cease.
          If you wish to terminate your account, you may simply discontinue
          using the Service.
        </p>

        <h2 className="text-2xl font-serif font-bold text-primary mb-4">7. Governing Law</h2>
        <p>
          These Terms and their outcome shall be governed by the laws of
          India, without regard to its conflict of law principles.
        </p>
      </div>
    </div>
  );
}