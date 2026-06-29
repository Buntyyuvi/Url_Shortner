import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Url {
  id: string;
  originalUrl: string;
  shortUrl: string;
  alias: string;
  expiryDate: string | null; // Format: YYYY-MM-DD
  createdAt: string;
  clicks: number;
  status: 'active' | 'expired';
}

export interface ClickRecord {
  id: string;
  urlId: string;
  timestamp: string; // ISO string
  device: 'Desktop' | 'Mobile' | 'Tablet';
  referrer: 'Direct' | 'Social Media' | 'Search Engines' | 'Email';
  country: string;
}

interface UrlContextType {
  urls: Url[];
  clicks: ClickRecord[];
  shortenUrl: (originalUrl: string, customAlias?: string, expiryDate?: string | null) => { success: boolean; url?: Url; error?: string };
  deleteUrl: (id: string) => void;
  updateUrl: (id: string, updates: Partial<Url>) => void;
  simulateClick: (id: string, device?: 'Desktop' | 'Mobile' | 'Tablet', referrer?: 'Direct' | 'Social Media' | 'Search Engines' | 'Email') => void;
  generateMockDataForUrl: (id: string, count: number) => void;
}

const UrlContext = createContext<UrlContextType | undefined>(undefined);

const INITIAL_URLS: Url[] = [
  {
    id: '1',
    originalUrl: 'https://github.com/google/gemini-pro',
    shortUrl: 'snap.lk/gemini',
    alias: 'gemini',
    expiryDate: null,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
    clicks: 142,
    status: 'active',
  },
  {
    id: '2',
    originalUrl: 'https://react.dev/reference/react/hooks',
    shortUrl: 'snap.lk/react-hooks',
    alias: 'react-hooks',
    expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    clicks: 89,
    status: 'active',
  },
  {
    id: '3',
    originalUrl: 'https://tailwindcss.com/docs/installation',
    shortUrl: 'snap.lk/tw-v4',
    alias: 'tw-v4',
    expiryDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // expired 2 days ago
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
    clicks: 304,
    status: 'expired',
  }
];

// Helper to generate mock clicks distribution
const generateMockClicks = (urlId: string, totalCount: number, baseDate: Date): ClickRecord[] => {
  const devices: ('Desktop' | 'Mobile' | 'Tablet')[] = ['Desktop', 'Mobile', 'Tablet'];
  const referrers: ('Direct' | 'Social Media' | 'Search Engines' | 'Email')[] = ['Direct', 'Social Media', 'Search Engines', 'Email'];
  const countries = ['United States', 'India', 'United Kingdom', 'Germany', 'Canada', 'Japan', 'France', 'Australia'];
  
  const deviceProbs = [0.55, 0.35, 0.1]; // Desktop, Mobile, Tablet
  const referrerProbs = [0.3, 0.4, 0.2, 0.1]; // Direct, Social, Search, Email
  const countryProbs = [0.4, 0.25, 0.1, 0.08, 0.07, 0.04, 0.03, 0.03];

  const chooseIndex = (probs: number[]) => {
    const r = Math.random();
    let sum = 0;
    for (let i = 0; i < probs.length; i++) {
      sum += probs[i];
      if (r <= sum) return i;
    }
    return probs.length - 1;
  };

  const records: ClickRecord[] = [];
  for (let i = 0; i < totalCount; i++) {
    // Distribute clicks over the last N days randomly
    const daysOffset = Math.random() * 10; // Up to 10 days before baseDate
    const clickTime = new Date(baseDate.getTime() - daysOffset * 24 * 60 * 60 * 1000);
    
    records.push({
      id: `${urlId}-click-${i}`,
      urlId,
      timestamp: clickTime.toISOString(),
      device: devices[chooseIndex(deviceProbs)],
      referrer: referrers[chooseIndex(referrerProbs)],
      country: countries[chooseIndex(countryProbs)],
    });
  }
  return records;
};

export const UrlProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [urls, setUrls] = useState<Url[]>(() => {
    const stored = localStorage.getItem('snaplink_urls');
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Url[];
        // Auto update status based on current date
        const todayStr = new Date().toISOString().split('T')[0];
        return parsed.map(url => {
          if (url.expiryDate && url.expiryDate < todayStr) {
            return { ...url, status: 'expired' };
          }
          return url;
        });
      } catch (e) {
        console.error('Error parsing stored URLs', e);
      }
    }
    return INITIAL_URLS;
  });

  const [clicks, setClicks] = useState<ClickRecord[]>(() => {
    const stored = localStorage.getItem('snaplink_clicks');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error('Error parsing stored clicks', e);
      }
    }
    
    // Seed initial clicks
    let initialClicks: ClickRecord[] = [];
    INITIAL_URLS.forEach(url => {
      initialClicks = [...initialClicks, ...generateMockClicks(url.id, url.clicks, new Date(url.createdAt))];
    });
    return initialClicks;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('snaplink_urls', JSON.stringify(urls));
  }, [urls]);

  useEffect(() => {
    localStorage.setItem('snaplink_clicks', JSON.stringify(clicks));
  }, [clicks]);

  // Periodic expiration checker (just in case)
  useEffect(() => {
    const interval = setInterval(() => {
      const todayStr = new Date().toISOString().split('T')[0];
      setUrls(prev => prev.map(url => {
        if (url.expiryDate && url.expiryDate < todayStr && url.status !== 'expired') {
          return { ...url, status: 'expired' };
        }
        return url;
      }));
    }, 60000); // check every minute
    return () => clearInterval(interval);
  }, []);

  const shortenUrl = (originalUrl: string, customAlias?: string, expiryDate?: string | null) => {
    // Basic validation
    if (!originalUrl) {
      return { success: false, error: 'URL is required' };
    }

    let cleanUrl = originalUrl.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = 'https://' + cleanUrl;
    }

    // Validate URL syntax
    try {
      new URL(cleanUrl);
    } catch (_) {
      return { success: false, error: 'Please enter a valid URL' };
    }

    let alias = customAlias ? customAlias.trim().toLowerCase() : '';
    
    if (alias) {
      // Validate alias format (alphanumeric and dashes/underscores)
      if (!/^[a-z0-9-_]+$/i.test(alias)) {
        return { success: false, error: 'Alias must only contain letters, numbers, dashes (-) and underscores (_)' };
      }

      // Check duplicate alias
      const exists = urls.some(u => u.alias.toLowerCase() === alias.toLowerCase());
      if (exists) {
        return { success: false, error: 'This custom alias is already in use. Please choose another one.' };
      }
    } else {
      // Generate a random 6-character alphanumeric alias
      const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
      let randomAlias = '';
      let attempts = 0;
      do {
        randomAlias = '';
        for (let i = 0; i < 6; i++) {
          randomAlias += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        attempts++;
      } while (urls.some(u => u.alias === randomAlias) && attempts < 100);
      alias = randomAlias;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const status = (expiryDate && expiryDate < todayStr) ? 'expired' : 'active';
    
    const newUrl: Url = {
      id: Date.now().toString(),
      originalUrl: cleanUrl,
      shortUrl: `snap.lk/${alias}`,
      alias,
      expiryDate: expiryDate || null,
      createdAt: new Date().toISOString(),
      clicks: 0,
      status,
    };

    setUrls(prev => [newUrl, ...prev]);

    // Seed mock clicks so we have instant visual analytics for the newly created link
    generateMockDataForUrl(newUrl.id, Math.floor(Math.random() * 20) + 5);

    return { success: true, url: newUrl };
  };

  const deleteUrl = (id: string) => {
    setUrls(prev => prev.filter(u => u.id !== id));
    setClicks(prev => prev.filter(c => c.urlId !== id));
  };

  const updateUrl = (id: string, updates: Partial<Url>) => {
    setUrls(prev => prev.map(u => {
      if (u.id === id) {
        const merged = { ...u, ...updates };
        const todayStr = new Date().toISOString().split('T')[0];
        // Re-evaluate status
        merged.status = (merged.expiryDate && merged.expiryDate < todayStr) ? 'expired' : 'active';
        return merged;
      }
      return u;
    }));
  };

  const simulateClick = (
    id: string, 
    device?: 'Desktop' | 'Mobile' | 'Tablet', 
    referrer?: 'Direct' | 'Social Media' | 'Search Engines' | 'Email'
  ) => {
    // Find URL
    const url = urls.find(u => u.id === id);
    if (!url || url.status === 'expired') return;

    // Increment click count
    setUrls(prev => prev.map(u => {
      if (u.id === id) {
        return { ...u, clicks: u.clicks + 1 };
      }
      return u;
    }));

    // Add click record
    const devices: ('Desktop' | 'Mobile' | 'Tablet')[] = ['Desktop', 'Mobile', 'Tablet'];
    const referrers: ('Direct' | 'Social Media' | 'Search Engines' | 'Email')[] = ['Direct', 'Social Media', 'Search Engines', 'Email'];
    const countries = ['United States', 'India', 'United Kingdom', 'Germany', 'Canada', 'Japan', 'France', 'Australia'];

    const newClick: ClickRecord = {
      id: `click-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      urlId: id,
      timestamp: new Date().toISOString(),
      device: device || devices[Math.floor(Math.random() * devices.length)],
      referrer: referrer || referrers[Math.floor(Math.random() * referrers.length)],
      country: countries[Math.floor(Math.random() * countries.length)],
    };

    setClicks(prev => [newClick, ...prev]);
  };

  const generateMockDataForUrl = (urlId: string, count: number) => {
    const mockClicks = generateMockClicks(urlId, count, new Date());
    setClicks(prev => [...prev, ...mockClicks]);
    setUrls(prev => prev.map(u => {
      if (u.id === urlId) {
        return { ...u, clicks: u.clicks + count };
      }
      return u;
    }));
  };

  return (
    <UrlContext.Provider value={{
      urls,
      clicks,
      shortenUrl,
      deleteUrl,
      updateUrl,
      simulateClick,
      generateMockDataForUrl
    }}>
      {children}
    </UrlContext.Provider>
  );
};

export const useUrls = () => {
  const context = useContext(UrlContext);
  if (context === undefined) {
    throw new Error('useUrls must be used within a UrlProvider');
  }
  return context;
};
