import React, { useEffect, useState } from 'react';
import { API_URL } from '../utils/api';

const DEVELOPER_INFO = {
  name: 'OM Rawal',
  role: 'Software Engineer at Citi Bank',
  photo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm49NSh79xWao0NNvPzjOBF7tKuvmzu095JqWAhkvkklDo0syZFW83D1q_&s=10',
  website: 'https://omrawal.com',
};

// Banner interval in milliseconds. Set via VITE_BANNER_INTERVAL_MS in .env.
// Default: 600000 (10 minutes). Change this value in .env to adjust frequency.
const BANNER_INTERVAL_MS = Number(import.meta.env.VITE_BANNER_INTERVAL_MS) || 600000;

// Check if user is activated (has a valid token)
const isActivated = () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return false;
    // Minimal check - just verify token exists and user is logged in
    return true;
  } catch {
    return false;
  }
};

export default function DeveloperBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [isActivatedUser, setIsActivatedUser] = useState(isActivated());

  // Check activation status on mount
  useEffect(() => {
    setIsActivatedUser(isActivated());
  }, []);

  // Show banner after interval (configurable) for activated users only
  useEffect(() => {
    if (!isActivatedUser) return;

    const timer = setTimeout(() => {
      setShowBanner(true);
    }, BANNER_INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [isActivatedUser, BANNER_INTERVAL_MS]);

  // Open link in new tab
  const openLink = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const dismiss = () => {
    setShowBanner(false);
  };

  if (!isActivatedUser || !showBanner) return null;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white text-primary shadow-2xl rounded-2xl px-6 py-6 max-w-sm w-full z-50 animate-in fade-in">
      <div className="flex items-center gap-4">
        <a
          href={DEVELOPER_INFO.website}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => { e.preventDefault(); openLink(DEVELOPER_INFO.website); }}
          className="w-16 h-16 rounded-full overflow-hidden border-2 border-gold flex-shrink-0 flex items-center justify-center bg-cream"
        >
          <img src={DEVELOPER_INFO.photo} alt={DEVELOPER_INFO.name} className="w-full h-full object-cover" />
        </a>
        <div className="flex-1 min-w-0">
          <h3 className="font-serif font-bold text-primary text-lg leading-tight">Meet the Developer</h3>
          <p className="text-text text-sm font-medium mt-1">
            <a
              href={DEVELOPER_INFO.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => { e.preventDefault(); openLink(DEVELOPER_INFO.website); }}
              className="text-primary hover:underline"
            >
              {DEVELOPER_INFO.name}
            </a>
          </p>
          <p className="text-text/60 text-xs">{DEVELOPER_INFO.role}</p>
        </div>
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          className="text-text/40 hover:text-primary text-lg leading-none flex-shrink-0"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
