import React, { useState } from 'react';
import type { Url } from '../context/UrlContext';
import { Globe, Tag, Calendar, Zap, Pencil, Copy, Check, QrCode, ExternalLink, RefreshCw } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useCreateUrl } from '@/hooks/useCreateUrl';
import type { CreateUrlResponse } from '@/types/url';

interface HomeProps {
  setActiveTab: (tab: 'home' | 'my-urls' | 'analytics') => void;
  onRedirectSimulate: (url: Url) => void;
}

export const Home: React.FC<HomeProps> = ({ setActiveTab, onRedirectSimulate }) => {
  // const { shortenUrl } = useUrls();

  const [longUrl, setLongUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [successUrl, setSuccessUrl] = useState<CreateUrlResponse["data"] | null>(null);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const createUrlMutation = useCreateUrl();

  const handleShorten = async (
    useAlias: boolean
  ) => {

    setError(null);
    setCopied(false);

    if (!longUrl) {

      setError(
        "Please enter a long URL"
      );

      return;
    }

    if (
      useAlias &&
      !customAlias.trim()
    ) {
      setError(
        "Please enter a custom alias"
      );

      return;
    }

    try {
      const response = await createUrlMutation.mutateAsync({
        originalUrl: longUrl,
        customAlias: useAlias ? customAlias : undefined,
        expiresAt: expiryDate
          ? new Date(`${expiryDate}T23:59:59.999Z`).toISOString()
          : undefined,
      });

      setSuccessUrl(response.data);

      setLongUrl("");
      setCustomAlias("");
      setExpiryDate("");

    } catch (error: any) {

      setError(
        error.response?.data?.message ||
        "Failed to create URL"
      );
    }
  };

  const generatedUrl =
    successUrl
      ? `${import.meta.env.VITE_API_BASE_URL}/api/url/${successUrl.shortCode}`
      : "";

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Banner */}
      <section className="bg-brand-green-dark text-white py-16 px-4 text-center select-none">
        <div className="max-w-4xl mx-auto space-y-4">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">
            Shorten. Share. Track.
          </h1>
          <p className="text-emerald-100/90 text-lg sm:text-xl font-normal max-w-2xl mx-auto leading-relaxed">
            Transform long URLs into powerful short links with custom aliases and expiry control
          </p>
        </div>
      </section>

      {/* Mint Green Content Body */}
      <section className="flex-1 bg-gradient-to-b from-emerald-50/40 to-slate-50 py-12 px-4 flex flex-col justify-start items-center">

        {/* Main Shortener Form Card */}
        {!successUrl ? (
          <div className="w-full max-w-3xl bg-white rounded-3xl shadow-xl shadow-emerald-950/5 border border-emerald-50/50 p-6 md:p-10 transition-all duration-300">
            <h2 className="text-2xl md:text-3xl font-extrabold text-brand-green-dark mb-8 tracking-tight">
              Create Your Short URL
            </h2>

            <div className="space-y-6">
              {/* Long URL Input */}
              <div className="space-y-2">
                <label htmlFor="longUrl" className="block text-sm font-bold text-slate-700">
                  Enter Long URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Globe className="h-5 w-5 text-emerald-600" />
                  </div>
                  <input
                    type="url"
                    id="longUrl"
                    className="block w-full pl-12 pr-4 py-4 border border-slate-200 rounded-2xl bg-slate-50/30 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white text-base transition-all-custom"
                    placeholder="https://your-long-website-url.com"
                    value={longUrl}
                    onChange={(e) => setLongUrl(e.target.value)}
                  />
                </div>
              </div>

              {/* Separator / Customize Optional label */}
              <div className="relative flex items-center justify-center my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100"></div>
                </div>
                <span className="relative px-4 bg-white text-xs font-bold tracking-widest text-slate-400 uppercase">
                  Customize Your Link (Optional)
                </span>
              </div>

              {/* Grid for custom alias & expiry */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Custom Alias input */}
                <div className="space-y-2">
                  <label htmlFor="customAlias" className="block text-sm font-bold text-slate-700">
                    Custom Alias
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Tag className="h-5 w-5 text-emerald-600" />
                    </div>
                    <input
                      type="text"
                      id="customAlias"
                      className="block w-full pl-12 pr-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50/30 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white text-base transition-all-custom"
                      placeholder="e.g. my-brand-link"
                      value={customAlias}
                      onChange={(e) => setCustomAlias(e.target.value)}
                    />
                  </div>
                </div>

                {/* Expiry Date picker */}
                <div className="space-y-2">
                  <label htmlFor="expiryDate" className="block text-sm font-bold text-slate-700">
                    Expiry Date
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-emerald-600" />
                    </div>
                    <input
                      type="date"
                      id="expiryDate"
                      min={new Date().toISOString().split('T')[0]}
                      className="block w-full pl-12 pr-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50/30 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white text-base transition-all-custom"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                    />
                  </div>
                </div>

              </div>

              {/* Error message */}
              {error && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-600 text-sm font-medium">
                  {error}
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">

                {/* Generate Random Short URL button */}
                <button
                  type="button"
                  onClick={() => handleShorten(false)}
                  disabled={createUrlMutation.isPending}
                  className="flex items-center justify-center gap-2 py-4 px-6 bg-brand-green hover:bg-brand-green-hover text-white font-semibold rounded-2xl shadow-md shadow-emerald-700/10 cursor-pointer select-none transition-all-custom disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Zap className="h-5 w-5 fill-white stroke-none" />

                  {
                    createUrlMutation.isPending
                      ? "Creating..."
                      : "Generate Random Short URL"
                  }
                  Generate Random Short URL
                </button>

                {/* Use Custom Alias button */}
                <button
                  type="button"
                  onClick={() => handleShorten(true)}
                  disabled={createUrlMutation.isPending}
                  className="flex items-center justify-center gap-2 py-4 px-6 border-2 border-brand-green bg-white hover:bg-emerald-50 text-brand-green hover:text-brand-green-hover font-semibold rounded-2xl cursor-pointer select-none transition-all-custom disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Pencil className="h-5 w-5 text-brand-orange" />

                  {
                    createUrlMutation.isPending
                      ? "Creating..."
                      : "Use Custom Alias"
                  }
                  Use Custom Alias
                </button>

              </div>

              {/* Notice footnote */}
              <p className="text-center text-xs text-slate-400 italic pt-2">
                Short URLs without an expiry date will remain active indefinitely.
              </p>

            </div>
          </div>
        ) : (
          /* Success Screen Card */
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl shadow-emerald-950/5 border border-emerald-50/50 p-6 md:p-10 text-center animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="h-8 w-8 text-brand-green stroke-[3]" />
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 mb-2 tracking-tight">
              Short Link Generated!
            </h2>
            <p className="text-slate-500 mb-8 max-w-md mx-auto text-sm sm:text-base">
              Your link is ready. Share it now or preview how it works in our simulation.
            </p>

            {/* Generated Short URL Box */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
              <div className="text-left overflow-hidden w-full">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Shortened URL</span>
                <span className="text-lg font-bold text-emerald-700 break-all select-all">
                  {generatedUrl}
                </span>
              </div>
              <div className="flex gap-2 w-full sm:w-auto shrink-0 justify-end">
                <button
                  onClick={() => copyToClipboard(generatedUrl)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 py-3 px-5 bg-slate-200/70 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer transition-all-custom text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Link
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowQr(!showQr)}
                  className={`py-3 px-3 rounded-xl border border-slate-200 cursor-pointer transition-all-custom ${showQr ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white hover:bg-slate-50 text-slate-600'
                    }`}
                  title="Toggle QR Code"
                >
                  <QrCode className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* QR Code Segment */}
            {showQr && (
              <div className="mb-8 p-6 bg-slate-50 rounded-2xl inline-block border border-slate-100/50 animate-in slide-in-from-top-4 duration-300">
                <div className="bg-white p-4 rounded-xl shadow-sm inline-block">
                  <QRCodeSVG value={generatedUrl} size={160} />
                </div>
                <p className="text-xs text-slate-400 mt-3 font-semibold">Scan to visit short URL</p>
              </div>
            )}

            {/* Target URL Info */}
            <div className="text-left border border-slate-100 rounded-2xl p-4 mb-8">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Destination</span>
              <a
                href={successUrl.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 hover:text-emerald-700 text-sm font-medium break-all flex items-center gap-1 inline-flex"
              >
                {successUrl.originalUrl}
                <ExternalLink className="h-3.5 w-3.5 inline shrink-0" />
              </a>
            </div>

            {/* Success Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => {
                  const url: Url = {
                    id: successUrl._id,
                    originalUrl: successUrl.originalUrl,
                    shortUrl: `${import.meta.env.VITE_API_BASE_URL}/api/url/${successUrl.shortCode}`,
                    alias: successUrl.shortCode,
                    expiryDate: successUrl.expiresAt,
                    createdAt: successUrl.createdAt,
                    clicks: successUrl.clickCount,
                    status: (successUrl.expiresAt && new Date(successUrl.expiresAt) < new Date() ? "expired" : "active") as "active" | "expired",
                  };
                  onRedirectSimulate(url);
                }}
                className="flex items-center justify-center gap-1 py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl cursor-pointer shadow-sm transition-all-custom text-sm"
              >
                <RefreshCw className="h-4 w-4 animate-spin-slow" />
                Simulate Click
              </button>
              <button
                onClick={() => {
                  setActiveTab('analytics');
                }}
                className="flex items-center justify-center gap-1 py-3.5 px-4 border border-slate-200 hover:border-slate-300 bg-white text-slate-600 hover:text-slate-800 font-semibold rounded-xl cursor-pointer transition-all-custom text-sm"
              >
                Track Analytics
              </button>
              <button
                onClick={() => {
                  setSuccessUrl(null);
                  setError(null);
                }}
                className="flex items-center justify-center gap-1 py-3.5 px-4 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl cursor-pointer transition-all-custom text-sm"
              >
                Shorten Another
              </button>
            </div>
          </div>
        )}

      </section>
    </div>
  );
};
export default Home;
