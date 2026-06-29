import { useState, useCallback } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { UrlProvider } from './context/UrlContext';
import type { Url } from './context/UrlContext';
import Header from './components/Header';
import Landing from './dashboard/Landing';
import Home from './pages/Home';
import MyUrls from './pages/MyUrls';
import Analytics from './pages/Analytics';
import MockRedirect from './components/MockRedirect';
import './App.css';

function MainAppContent() {
  const [activeTab, setActiveTab] = useState<'home' | 'my-urls' | 'analytics'>('home');
  const [simulatingUrl, setSimulatingUrl] = useState<Url | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 flex flex-col">
        {activeTab === 'home' && (
          <Home
            setActiveTab={setActiveTab}
            onRedirectSimulate={setSimulatingUrl}
          />
        )}
        {activeTab === 'my-urls' && (
          <MyUrls />
        )}
        {activeTab === 'analytics' && (
          <Analytics />
        )}
      </main>
      <footer className="bg-white border-t border-slate-100 py-8 text-center text-xs text-slate-400 font-semibold select-none">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>&copy; {new Date().getFullYear()} SnapLink URL Shortener Inc. All rights reserved.</p>
          <div className="flex justify-center gap-4 text-slate-400/80">
            <span className="hover:text-emerald-700 cursor-pointer transition-colors">Privacy Policy</span>
            <span>&bull;</span>
            <span className="hover:text-emerald-700 cursor-pointer transition-colors">Terms of Service</span>
            <span>&bull;</span>
            <span className="hover:text-emerald-700 cursor-pointer transition-colors">API Docs</span>
          </div>
        </div>
      </footer>
      {simulatingUrl && (
        <MockRedirect
          url={simulatingUrl}
          onClose={() => setSimulatingUrl(null)}
        />
      )}
    </div>
  );
}

function App() {
  const { isSignedIn } = useAuth();
  const [showApp, setShowApp] = useState(false);

  const handleAuthSuccess = useCallback(() => {
    setShowApp(true);
  }, []);

  if (!isSignedIn && !showApp) {
    return <Landing onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <UrlProvider>
      <MainAppContent />
    </UrlProvider>
  );
}

export default App;
