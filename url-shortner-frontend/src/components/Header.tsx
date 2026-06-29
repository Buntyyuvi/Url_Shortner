import React from 'react';
import { Link2 } from 'lucide-react';

interface HeaderProps {
  activeTab: 'home' | 'my-urls' | 'analytics';
  setActiveTab: (tab: 'home' | 'my-urls' | 'analytics') => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'home', label: 'Home' },
    { id: 'my-urls', label: 'My URLs' },
    { id: 'analytics', label: 'Analytics' }
  ] as const;

  return (
    <header className="bg-brand-green-dark text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo Section */}
          <div 
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => setActiveTab('home')}
          >
            <div className="p-2 bg-white/10 rounded-lg">
              <Link2 className="h-6 w-6 text-white stroke-[2.5]" />
            </div>
            <span className="font-sans font-bold text-2xl tracking-tight">SnapLink</span>
          </div>

          {/* Navigation Tabs */}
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
        </div>
      </div>
    </header>
  );
};
export default Header;
