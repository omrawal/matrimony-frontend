import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-primary-dark text-white py-16 relative overflow-hidden">
      <div className="absolute inset-0 ornament opacity-3" style={{ backgroundSize: '200px' }}></div>
      <div className="container relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div className="md:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 gold-gradient rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
              </div>
              <div>
                <span className="font-serif text-xl font-semibold">Brahman Seva Samaj</span>
                <p className="text-gold text-xs tracking-widest uppercase">51st Year • Since 1974</p>
              </div>
            </Link>
            <p className="text-white/60 max-w-xs leading-relaxed mb-6">
              India's most trusted matrimony platform for Brahmin & Vaishnav communities. 
              Hand-verified profiles, family privacy, and traditional astrological matching.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-2.717 0-4.92 2.203-4.92 4.917 0 .39.045.765.127 1.124C7.691 8.095 4.067 6.13 1.64 3.162c-.427.722-.666 1.561-.666 2.475 0 1.71.87 3.213 2.188 4.096-.807-.026-1.566-.247-2.229-.616v.06c0 2.385 1.693 4.374 3.946 4.827-.413.111-.849.171-1.296.171-.314 0-.615-.03-.916-.086.631 1.953 2.445 3.377 4.604 3.417-1.687 1.319-3.809 2.105-6.102 2.105-.39 0-.776-.023-1.157-.067 2.189 1.394 4.768 2.209 7.557 2.209 9.054 0 13.999-7.496 13.999-13.986 0-.213-.005-.426-.014-.637.962-.695 1.797-1.562 2.457-2.549z"/>
                </svg>
              </a>
              <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </a>
              <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
              <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-gold/20 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-.058-1.281-.072-1.69-.072-4.948 0-3.26.013-3.668.072-4.947.195-4.354 2.618-6.78 6.98-6.98z"/>
                </svg>
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-gold mb-5 tracking-wider uppercase text-sm">Quick Links</h4>
            <ul className="space-y-3">
              <li><Link to="/dashboard" className="text-white/70 hover:text-gold transition-colors">Browse Matches</Link></li>
              <li><Link to="/shortlist" className="text-white/70 hover:text-gold transition-colors">My Shortlist</Link></li>
              <li><Link to="/register" className="text-white/70 hover:text-gold transition-colors">Register</Link></li>
              <li><Link to="/login" className="text-white/70 hover:text-gold transition-colors">Login</Link></li>
              <li><Link to="/profile" className="text-white/70 hover:text-gold transition-colors">My Profile</Link></li>
              <li><Link to="/event-gallery" className="text-white/70 hover:text-gold transition-colors">Event Gallery</Link></li>
              <li><Link to="/success-gallery" className="text-white/70 hover:text-gold transition-colors">Success Gallery</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-gold mb-5 tracking-wider uppercase text-sm">About</h4>
            <ul className="space-y-3">
              <li><Link to="#" className="text-white/70 hover:text-gold transition-colors">Developed by omrawal</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-gold mb-5 tracking-wider uppercase text-sm">Contact & Support</h4>
            <ul className="space-y-3">
              <li>
                <a href="mailto:bsskandivali@gmail.com" className="text-white/70 hover:text-gold transition-colors">
                  bsskandivali@gmail.com
                </a>
              </li>
              <li><Link to="#" className="text-white/70 hover:text-gold transition-colors">Help Center</Link></li>
              <li><Link to="/terms-and-conditions" className="text-white/70 hover:text-gold transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy-policy" className="text-white/70 hover:text-gold transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">© 2024 Brahman Seva Samaj. All rights reserved. 51 Years of Sacred Service.</p>
          <p className="text-white/40 text-sm">Brahmin &amp; Vaishnav Matrimony • Serving since 1974</p>
        </div>
      </div>
    </footer>
  );
}