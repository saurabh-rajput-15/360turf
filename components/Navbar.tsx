'use client';

import React from 'react';
import { Calendar, User, Shield, Sparkles, LogOut, Phone } from 'lucide-react';

interface NavbarProps {
  currentView: 'land' | 'book' | 'academy' | 'my' | 'admin';
  onNavigate: (view: 'land' | 'book' | 'academy' | 'my' | 'admin') => void;
  userPhone: string | null;
  onLogout: () => void;
  onLoginClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  userPhone,
  onLogout,
  onLoginClick
}) => {
  return (
    <nav className="sticky top-0 z-40 bg-[#fffaf0]/95 backdrop-blur-md border-b border-[#e5e5e5]">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <button
          onClick={() => onNavigate('land')}
          className="flex items-center gap-2.5 text-left font-semibold text-xl tracking-tight text-[#0a0a0a] group cursor-pointer"
        >
          <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#ffd0b0] to-[#ff4d8b] shadow-sm flex items-center justify-center transition-transform group-hover:scale-110" />
          <span>The Arcade</span>
        </button>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-1.5 lg:gap-2">
          <button
            onClick={() => onNavigate('land')}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              currentView === 'land'
                ? 'text-[#0a0a0a] bg-[#ebe6d6]'
                : 'text-[#3a3a3a] hover:text-[#0a0a0a] hover:bg-[#faf5e8]'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => onNavigate('book')}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              currentView === 'book'
                ? 'text-[#0a0a0a] bg-[#ebe6d6]'
                : 'text-[#3a3a3a] hover:text-[#0a0a0a] hover:bg-[#faf5e8]'
            }`}
          >
            Book Turf & Courts
          </button>
          <button
            onClick={() => onNavigate('academy')}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
              currentView === 'academy'
                ? 'text-[#0a0a0a] bg-[#ebe6d6]'
                : 'text-[#3a3a3a] hover:text-[#0a0a0a] hover:bg-[#faf5e8]'
            }`}
          >
            Academy
          </button>
          <button
            onClick={() => onNavigate('my')}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              currentView === 'my'
                ? 'text-[#0a0a0a] bg-[#ebe6d6]'
                : 'text-[#3a3a3a] hover:text-[#0a0a0a] hover:bg-[#faf5e8]'
            }`}
          >
            <span>My Bookings</span>
            {userPhone && (
              <span className="w-2 h-2 rounded-full bg-[#22c55e]" title="Active session" />
            )}
          </button>
          <button
            onClick={() => onNavigate('admin')}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              currentView === 'admin'
                ? 'text-[#0a0a0a] bg-[#ebe6d6]'
                : 'text-[#6a6a6a] hover:text-[#0a0a0a] hover:bg-[#faf5e8]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        </div>

        {/* Action Zone */}
        <div className="flex items-center gap-2">
          {userPhone ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('my')}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-[#faf5e8] border border-[#e5e5e5] text-[#0a0a0a] cursor-pointer hover:bg-[#ebe6d6]"
                title="Signed in"
              >
                <Phone className="w-3 h-3 text-[#1a3a3a]" />
                <span>+91 {userPhone}</span>
              </button>
              <button
                onClick={onLogout}
                className="p-2 text-[#6a6a6a] hover:text-[#0a0a0a] hover:bg-[#faf5e8] rounded-lg transition-colors cursor-pointer"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              className="text-xs font-semibold text-[#0a0a0a] px-3 py-2 rounded-xl border border-[#e5e5e5] bg-[#fffaf0] hover:bg-[#faf5e8] transition-colors cursor-pointer"
            >
              Log in
            </button>
          )}

          <button
            onClick={() => onNavigate('book')}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-[#0a0a0a] text-white hover:bg-[#222222] transition-colors shadow-sm cursor-pointer whitespace-nowrap"
          >
            Book now
          </button>
        </div>
      </div>

      {/* Mobile Secondary Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-[#e5e5e5] px-2 py-1.5 bg-[#faf5e8] text-xs font-medium">
        <button
          onClick={() => onNavigate('land')}
          className={`px-2 py-1 rounded ${currentView === 'land' ? 'font-bold text-[#0a0a0a]' : 'text-[#6a6a6a]'}`}
        >
          Home
        </button>
        <button
          onClick={() => onNavigate('book')}
          className={`px-2 py-1 rounded ${currentView === 'book' ? 'font-bold text-[#0a0a0a]' : 'text-[#6a6a6a]'}`}
        >
          Slots
        </button>
        <button
          onClick={() => onNavigate('academy')}
          className={`px-2 py-1 rounded ${currentView === 'academy' ? 'font-bold text-[#0a0a0a]' : 'text-[#6a6a6a]'}`}
        >
          Academy
        </button>
        <button
          onClick={() => onNavigate('my')}
          className={`px-2 py-1 rounded ${currentView === 'my' ? 'font-bold text-[#0a0a0a]' : 'text-[#6a6a6a]'}`}
        >
          My Bookings
        </button>
        <button
          onClick={() => onNavigate('admin')}
          className={`px-2 py-1 rounded ${currentView === 'admin' ? 'font-bold text-[#0a0a0a]' : 'text-[#6a6a6a]'}`}
        >
          Admin
        </button>
      </div>
    </nav>
  );
};
