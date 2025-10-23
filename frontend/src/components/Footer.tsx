// --- START OF FILE frontend/src/components/Footer.tsx ---

import React from 'react';
import { Github, Twitter, Linkedin } from 'lucide-react';
import type { AppView } from '../App';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const footerLinks = [
    { label: 'Home', view: 'home' },
    { label: 'Upload', view: 'upload' },
    { label: 'Batch Processing', view: 'batch' },
    { label: 'API Access', view: 'api' },
    { label: 'Help Center', view: 'help' },
  ];

  const socialLinks = [
    { icon: Twitter, url: '#' },
    { icon: Github, url: '#' },
    { icon: Linkedin, url: '#' },
  ];

  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            {/* ... Logo and Social Links section is unchanged ... */}
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white tracking-wider uppercase">Navigation</h3>
            <ul className="mt-4 space-y-2">
              {footerLinks.map(link => (
                <li key={link.view}>
                  <button onClick={() => onNavigate(link.view as AppView)} className="text-base text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">{link.label}</button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white tracking-wider uppercase">Legal</h3>
            {/* --- THIS IS THE MODIFIED SECTION --- */}
            <ul className="mt-4 space-y-2">
                <li>
                  <button onClick={() => onNavigate('privacy')} className="text-base text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">Privacy Policy</button>
                </li>
                <li>
                  <button onClick={() => onNavigate('terms')} className="text-base text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">Terms of Service</button>
                </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-8 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">© {new Date().getFullYear()} TextExtract. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};