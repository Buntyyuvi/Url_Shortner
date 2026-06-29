import React, { useState, useEffect } from 'react';
import { useUrls } from '../context/UrlContext';
import type { Url } from '../context/UrlContext';
import { X, CheckCircle, Info } from 'lucide-react';

interface MockRedirectProps {
  url: Url | null;
  onClose: () => void;
}

export const MockRedirect: React.FC<MockRedirectProps> = ({ url, onClose }) => {
  const { simulateClick } = useUrls();
  const [step, setStep] = useState<'configure' | 'redirecting' | 'completed'>('configure');
  
  // Custom redirect mock variables
  const [device, setDevice] = useState<'Desktop' | 'Mobile' | 'Tablet'>('Desktop');
  const [referrer, setReferrer] = useState<'Direct' | 'Social Media' | 'Search Engines' | 'Email'>('Direct');
  
  const [countdown, setCountdown] = useState(3);

  // Expiration blocker
  const isExpired = url ? url.status === 'expired' : false;

  useEffect(() => {
    if (step !== 'redirecting') return;
    
    if (countdown === 0) {
      if (url) {
        // Track the click in local database
        simulateClick(url.id, device, referrer);
        
        // Open original URL in a new window
        window.open(url.originalUrl, '_blank', 'noopener,noreferrer');
      }
      setStep('completed');
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, step, url, simulateClick, device, referrer]);

  if (!url) return null;

  const handleStartRedirect = () => {
    if (isExpired) return;
    setStep('redirecting');
    setCountdown(3);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100/50 p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-all-custom cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {isExpired ? (
          /* Expired State Warning */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-500 font-extrabold text-2xl">
              !
            </div>
            <h3 className="text-xl font-bold text-slate-800">Short Link Expired</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">
              This shortened link (<span className="text-rose-600 font-bold">{url.shortUrl}</span>) reached its expiry date on{' '}
              <span className="font-semibold text-slate-700">
                {url.expiryDate ? new Date(url.expiryDate).toLocaleDateString() : 'unknown date'}
              </span>{' '}
              and is no longer accepting redirects.
            </p>
            <button
              onClick={onClose}
              className="mt-4 py-2.5 px-6 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-sm transition-all-custom cursor-pointer"
            >
              Close Window
            </button>
          </div>
        ) : step === 'configure' ? (
          /* Step 1: Configure metadata variables to simulate click */
          <div className="space-y-6">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-widest text-emerald-600 uppercase">Redirect Simulation</span>
              <h3 className="text-xl font-extrabold text-slate-800">Configure Test Metrics</h3>
              <p className="text-xs text-slate-400">Specify click telemetry metadata before running the redirect simulation.</p>
            </div>

            {/* Target information box */}
            <div className="bg-emerald-50/50 p-4 border border-emerald-50 rounded-2xl text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400 font-bold">SHORT LINK:</span>
                <span className="text-emerald-700 font-bold">https://{url.shortUrl}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400 font-bold shrink-0">REDIRECTS TO:</span>
                <span className="text-slate-600 font-medium truncate break-all">{url.originalUrl}</span>
              </div>
            </div>

            {/* Device select */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Simulated Device Type</label>
              <div className="grid grid-cols-3 gap-3">
                {(['Desktop', 'Mobile', 'Tablet'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDevice(d)}
                    className={`py-2 px-3 border rounded-xl text-xs font-bold cursor-pointer transition-all-custom ${
                      device === d
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Referrer select */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">Traffic Referral Channel</label>
              <div className="grid grid-cols-2 gap-3">
                {(['Direct', 'Social Media', 'Search Engines', 'Email'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setReferrer(r)}
                    className={`py-2.5 px-3 border rounded-xl text-xs font-bold cursor-pointer transition-all-custom ${
                      referrer === r
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-2xl text-sm transition-all-custom cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleStartRedirect}
                className="flex-1 py-3 px-4 bg-brand-green hover:bg-brand-green-hover text-white font-semibold rounded-2xl text-sm shadow-md shadow-emerald-700/10 transition-all-custom cursor-pointer"
              >
                Launch Simulation
              </button>
            </div>
          </div>
        ) : step === 'redirecting' ? (
          /* Step 2: Live Redirecting countdown & spinner */
          <div className="text-center py-8 space-y-6 animate-pulse">
            <div className="relative w-20 h-20 mx-auto">
              <div className="w-20 h-20 border-4 border-slate-100 border-t-emerald-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center font-bold text-slate-700 text-lg">
                {countdown}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-800">Redirecting to Destination...</h3>
              <p className="text-slate-400 text-xs">Simulating hit telemetry logging. Do not close this modal.</p>
            </div>

            <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl max-w-sm mx-auto text-left text-xs space-y-1.5 text-slate-500">
              <div>
                Device: <span className="font-bold text-slate-700">{device}</span>
              </div>
              <div>
                Referrer: <span className="font-bold text-slate-700">{referrer}</span>
              </div>
              <div>
                IP Origin Country: <span className="font-bold text-slate-700">United States (Simulated)</span>
              </div>
            </div>
          </div>
        ) : (
          /* Step 3: Redirect simulation Completed */
          <div className="text-center py-6 space-y-5">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="h-8 w-8 text-emerald-600" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-800">Simulation Finished!</h3>
              <p className="text-slate-500 text-sm">
                Click recorded successfully. The target website was opened in a new tab.
              </p>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-100/50 rounded-2xl max-w-xs mx-auto text-center text-xs font-semibold text-emerald-800 flex items-center gap-2 justify-center">
              <Info className="h-4 w-4 text-emerald-600" />
              Check **Analytics** to view updated charts.
            </div>

            <div className="flex gap-3 pt-4 justify-center">
              <button
                onClick={() => setStep('configure')}
                className="py-2.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl text-sm transition-all-custom cursor-pointer"
              >
                Test Again
              </button>
              <button
                onClick={onClose}
                className="py-2.5 px-5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-sm transition-all-custom cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
export default MockRedirect;
