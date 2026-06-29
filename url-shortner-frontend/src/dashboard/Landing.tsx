import React from 'react';
import { useAuth, useUser, useClerk } from '@clerk/clerk-react';
import { signinUser, signupUser } from '../api/authApi';
import { Link2, Sparkles, Shield, BarChart3 } from 'lucide-react';

interface LandingProps {
  onAuthSuccess: () => void;
}

export const Landing: React.FC<LandingProps> = ({ onAuthSuccess }) => {
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const clerk = useClerk();

  React.useEffect(() => {
    if (isSignedIn && user) {
      const syncUser = async () => {
        try {
          const token = await getToken({ template: 'jtmp_3FouDA6yt3Rr38JmbzZZl23ntRZ' });
          if (!token) return;

          const signinRes = await signinUser(token);

          if (!signinRes.success && signinRes.message?.includes('sign up')) {
            const signupRes = await signupUser(token);
            if (signupRes.success) {
              onAuthSuccess();
            }
          } else if (signinRes.success) {
            onAuthSuccess();
          }
        } catch (err) {
          console.error('Auth sync failed', err);
        }
      };
      syncUser();
    }
  }, [isSignedIn, user, onAuthSuccess, getToken]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-green-dark via-emerald-800 to-slate-900 flex flex-col">
      <header className="px-6 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white/10 rounded-lg">
              <Link2 className="h-6 w-6 text-white stroke-[2.5]" />
            </div>
            <span className="font-sans font-bold text-2xl tracking-tight text-white">SnapLink</span>
          </div>
          <div className="flex items-center gap-4">
            {isSignedIn ? (
              <div className="flex items-center gap-3 text-white text-sm">
                <img
                  src={user?.imageUrl}
                  alt=""
                  className="w-8 h-8 rounded-full border-2 border-white/30"
                />
                <span className="font-semibold">{user?.firstName || user?.emailAddresses?.[0]?.emailAddress}</span>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => clerk.openSignIn({})}
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-sm transition-all cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => clerk.openSignUp({})}
                  className="px-5 py-2.5 bg-white hover:bg-emerald-50 text-brand-green-dark font-semibold rounded-xl text-sm transition-all cursor-pointer"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-emerald-200 text-sm font-medium">
            <Sparkles className="h-4 w-4" />
            The simplest URL shortener on the web
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight leading-tight">
            Shorten Links.
            <br />
            <span className="text-emerald-300">Track Everything.</span>
          </h1>

          <p className="text-lg sm:text-xl text-emerald-100/80 max-w-2xl mx-auto leading-relaxed">
            Transform long URLs into powerful short links with custom aliases, expiry control, and real-time analytics.
          </p>

          {!isSignedIn && (
            <div className="flex items-center justify-center gap-4 pt-4">
              <button
                onClick={() => clerk.openSignUp({})}
                className="px-8 py-4 bg-white hover:bg-emerald-50 text-brand-green-dark font-bold rounded-2xl text-base shadow-xl shadow-black/20 transition-all cursor-pointer"
              >
                Create Free Account
              </button>
              <button
                onClick={() => clerk.openSignIn({})}
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-2xl text-base transition-all cursor-pointer"
              >
                Sign In
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-12">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 text-left border border-white/10">
              <Link2 className="h-8 w-8 text-emerald-300 mb-3" />
              <h3 className="text-white font-bold text-lg mb-1">Custom Aliases</h3>
              <p className="text-emerald-100/60 text-sm">Create memorable branded short links that reflect your identity.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 text-left border border-white/10">
              <Shield className="h-8 w-8 text-emerald-300 mb-3" />
              <h3 className="text-white font-bold text-lg mb-1">Expiry Control</h3>
              <p className="text-emerald-100/60 text-sm">Set expiration dates on links for time-sensitive campaigns.</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 text-left border border-white/10">
              <BarChart3 className="h-8 w-8 text-emerald-300 mb-3" />
              <h3 className="text-white font-bold text-lg mb-1">Click Analytics</h3>
              <p className="text-emerald-100/60 text-sm">Track click performance with detailed real-time statistics.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
export default Landing;
