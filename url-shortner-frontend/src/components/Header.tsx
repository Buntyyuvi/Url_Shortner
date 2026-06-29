import React from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';
import { Link2, LogOut } from 'lucide-react';

interface HeaderProps {
  activeTab: 'home' | 'my-urls' | 'analytics';
  setActiveTab: (tab: 'home' | 'my-urls' | 'analytics') => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const { user } = useUser();
  const clerk = useClerk();

  const tabs = [
    { id: 'home', label: 'Home' },
    { id: 'my-urls', label: 'My URLs' },
    { id: 'analytics', label: 'Analytics' }
  ] as const;

  return (
    <header className="bg-brand-green-dark text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-4">
            <div
              className="flex items-center gap-2 cursor-pointer select-none"
              onClick={() => setActiveTab('home')}
            >
              <div className="p-2 bg-white/10 rounded-lg">
                <Link2 className="h-6 w-6 text-white stroke-[2.5]" />
              </div>
              <span className="font-sans font-bold text-2xl tracking-tight">SnapLink</span>
            </div>
            {user && (
              <div className="hidden sm:flex items-center gap-2 ml-4 pl-4 border-l border-white/20">
                <img
                  src={user.imageUrl}
                  alt=""
                  className="w-7 h-7 rounded-full border-2 border-white/30"
                />
                <span className="text-sm font-medium text-emerald-100/90">
                  {user.firstName || user.emailAddresses?.[0]?.emailAddress?.split('@')[0] || 'User'}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <nav className="flex space-x-8">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative py-2 text-sm font-semibold tracking-wide transition-all duration-300 focus:outline-none cursor-pointer ${
                      isActive ? 'text-white' : 'text-emerald-100/75 hover:text-white'
                    }`}
                  >
                    {tab.label}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-1 bg-white rounded-full transition-all duration-300" />
                    )}
                  </button>
                );
              })}
            </nav>
            <button
              onClick={() => clerk.signOut()}
              className="p-2 hover:bg-white/10 text-emerald-100/75 hover:text-white rounded-xl transition-all cursor-pointer"
              title="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
export default Header;
