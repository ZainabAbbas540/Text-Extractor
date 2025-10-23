// --- START OF FILE frontend/src/components/Header.tsx ---

import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  Sun,
  Moon,
  Settings,
  User,
  LogOut,
  Home,
  Upload,
  History as HistoryIcon,
  BarChart3,
  Layers,
  Code,
  HelpCircle,
  LayoutDashboard
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import type { AppView } from '../App';
import { AuthModal } from './AuthModal';
import { toast } from './ui/Toaster';

/**
 * A custom React hook that detects clicks outside of a specified element.
 * This is used to close the profile dropdown menu.
 * @param callback The function to call when a click outside is detected.
 */
const useOutsideClick = (callback: () => void) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        callback();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [ref, callback]);
  return ref;
};

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentView, onNavigate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();

  const profileMenuRef = useOutsideClick(() => setIsProfileMenuOpen(false));

  // --- DYNAMIC NAVIGATION ITEMS ---
  // Links for users who are logged OUT
  const publicNavItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'upload', label: 'Upload', icon: Upload },
  ];

  // Links for users who are logged IN
  const privateNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload', icon: Upload },
    { id: 'batch', label: 'Batch', icon: Layers },
    { id: 'history', label: 'History', icon: HistoryIcon },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];
  
  // Action items that are always visible in some form
  const actionItems = [
      { id: 'api', label: 'API', icon: Code },
      { id: 'help', label: 'Help', icon: HelpCircle },
  ];

  // Choose which set of links to display based on authentication status
  const navigationItems = isAuthenticated ? privateNavItems : publicNavItems;

  /**
   * Handles navigation from the mobile menu, ensuring the menu closes after a selection.
   * @param view The AppView to navigate to.
   */
  const handleMobileNavigate = (view: AppView) => {
    onNavigate(view);
    setIsMenuOpen(false);
  };
  
  /**
   * Handles the complete logout process:
   * 1. Clears authentication state.
   * 2. Closes the profile menu and mobile menu.
   * 3. Navigates the user to the home page.
   * 4. Shows a confirmation message.
   */
  const handleLogout = () => {
    logout();
    setIsProfileMenuOpen(false);
    setIsMenuOpen(false); // Ensure mobile menu closes on logout
    onNavigate('home');
    toast.info("You have been logged out.");
  };

  // Effect to lock body scroll when the mobile menu is open for better UX
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    // Cleanup function to restore scroll when the component unmounts
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isMenuOpen]);


  return (
    <>
      {/* UPDATE: Removed backdrop-blur and opacity for a solid background */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">

            {/* Logo */}
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onNavigate(isAuthenticated ? 'dashboard' : 'home')}>
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">OCR</span>
              </div>
              <span className="font-bold text-xl text-gray-900 dark:text-white">TextExtract</span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-4">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id as AppView)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === item.id
                    ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            {/* Action Icons & User Menu (Right side) */}
            <div className="flex items-center space-x-2">
              {/* Desktop-only action icons */}
              <div className="hidden md:flex items-center space-x-2">
                  <button onClick={toggleTheme} className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800">
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                  </button>
                  <button onClick={() => onNavigate('api')} className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"><Code size={20} /></button>
                  <button onClick={() => onNavigate('help')} className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"><HelpCircle size={20} /></button>
              </div>

              {isAuthenticated ? (
                // If user is logged IN, show the profile dropdown
                <div className="relative" ref={profileMenuRef}>
                  <button onClick={() => setIsProfileMenuOpen(prev => !prev)} className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                    {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" /> : <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center"><User size={16} className="text-white" /></div>}
                  </button>
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border dark:border-gray-700 py-1 z-50">
                      <div className="px-4 py-2 border-b dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                      </div>
                      <button onClick={() => { onNavigate('settings'); setIsProfileMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"><Settings size={14}/> Settings</button>
                      <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"><LogOut size={14}/> Logout</button>
                    </div>
                  )}
                </div>
              ) : (
                // If user is logged OUT, show the Sign In button (desktop only)
                <button onClick={() => setIsAuthModalOpen(true)} className="hidden md:inline-flex bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">Sign In</button>
              )}

              {/* Mobile Menu Button (Hamburger/X) */}
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-300">
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* --- MOBILE MENU --- */}
        {/* This entire block is the fullscreen overlay for mobile devices */}
        {isMenuOpen && (
          <div className="md:hidden fixed inset-0 top-16 bg-white dark:bg-gray-900 z-50 p-4">
            <div className="flex flex-col h-full">
              {/* Main Navigation Links */}
              <nav className="flex flex-col space-y-2">
                {navigationItems.map((item) => (
                  <button
                    key={`mobile-${item.id}`}
                    onClick={() => handleMobileNavigate(item.id as AppView)}
                    className={`flex items-center space-x-3 p-3 rounded-lg text-base font-medium transition-colors ${
                      currentView === item.id
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <item.icon size={22} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>

              <hr className="my-4 border-gray-200 dark:border-gray-700" />

              {/* Action Links (API, Help) */}
              <nav className="flex flex-col space-y-2">
                  {actionItems.map((item) => (
                      <button
                          key={`mobile-${item.id}`}
                          onClick={() => handleMobileNavigate(item.id as AppView)}
                          className={`flex items-center space-x-3 p-3 rounded-lg text-base font-medium transition-colors ${
                              currentView === item.id
                              ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                          }`}
                      >
                          <item.icon size={22} />
                          <span>{item.label}</span>
                      </button>
                  ))}
              </nav>

              {/* This spacer pushes the final actions to the bottom of the screen */}
              <div className="flex-grow" />

              {/* Bottom Actions: Theme Toggle & Auth */}
              <div className="flex flex-col space-y-4 pt-4">
                <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Switch Theme</span>
                  <button onClick={toggleTheme} className="p-2 rounded-full text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700">
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                  </button>
                </div>
                
                {!isAuthenticated ? (
                   <button onClick={() => { setIsAuthModalOpen(true); setIsMenuOpen(false); }} className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg text-base font-medium">
                      Sign In
                   </button>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </header>
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
};