import React, { useEffect, useState } from 'react';

const DEVELOPER_INFO = {
  name: 'omrawal',
  title: 'Full Stack Developer',
  website: 'https://omrawal.com',
  description: 'Creator of BSS Matrimony - Brahman Seva Samaj Matrimony Platform',
  otherProjects: [
    'BSS Admin Panel',
    'Matrimony API',
    'Cloudinary Integration Tools'
  ]
};

export default function DeveloperBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [hasSeen, hasSeenLocal = useState(false)] = useState(() => {
    // Check if user has already dismissed this banner
    const stored = localStorage.getItem('developer_banner_dismissed');
    return stored === 'true';
  });

  // Show banner after 10 minutes (600000ms) of page load or last dismissal
  useEffect(() => {
    if (hasSeen) return;

    const timer = setTimeout(() => {
      setShowBanner(true);
    }, 600000); // 10 minutes

    return () => clearTimeout(timer);
  }, [hasSeen]);

  const dismiss = () => {
    setShowBanner(false);
    localStorage.setItem('developer_banner_dismissed', 'true');
  };

  if (hasSeen || !showBanner) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white text-primary shadow-2xl rounded-2xl px-6 py-8 max-w-md w-full z-50 animate-in fade-in">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 gold-gradient rounded-2xl flex items-center justify-center flex-shrink-0">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-serif font-bold text-primary text-lg mb-1">Meet the Developer</h3>
          <p className="text-text/70 text-sm mb-2">Brahman Seva Samaj Matrimony Platform</p>
          <p className="text-text/70 text-xs">Created by {DEVELOPER_INFO.name} — {DEVELOPER_INFO.title}</p>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border/50">
        <p className="text-text/60 text-sm mb-4">
          {DEVELOPER_INFO.description}
        </p>

        <div className="space-y-3">
          <button
            onClick={dismiss}
            className="flex-1 bg-primary text-white py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
          >
            Got it
          </button>
          <div className="flex gap-2">
            {DEVELOPER_INFO.otherProjects.map((project, i) => (
              <a
                key={i}
                href={`https://omrawal.com/project/${i}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-cream text-primary py-1 rounded-lg text-xs font-medium hover:bg-border/40 transition-colors"
              >
                {project}
              </a>
            ))}
          </div>
          <div>
            <a
              href="mailto:omrawal@example.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary text-sm hover:underline transition-colors"
            >
              Contact Developer
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
