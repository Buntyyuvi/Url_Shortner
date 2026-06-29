import React, { useState } from 'react';
import { useGetAllUrl } from '@/hooks/useGetAllUrl';
import { useUpdateUrl } from '@/hooks/useUpdateUrl';
import { useDeleteUrl } from '@/hooks/useDeleteUrl';
import { useGetUrlStats } from '@/hooks/useGetUrlStats';
import type { Url } from '../context/UrlContext';
import { Search, Copy, Check, Trash2, Edit2, Play, ExternalLink, Calendar, X, AlertTriangle, BarChart2 } from 'lucide-react';

interface MyUrlsProps {
  onRedirectSimulate?: (url: Url) => void;
}

export const MyUrls: React.FC<MyUrlsProps> = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { data, isLoading, error } = useGetAllUrl();
  const updateUrlMutation = useUpdateUrl();
  const deleteUrlMutation = useDeleteUrl();
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired'>('all');

  // Edit State
  const [editingUrl, setEditingUrl] = useState<Url | null>(null);
  const [editOriginalUrl, setEditOriginalUrl] = useState('');
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  // Delete State
  const [deletingUrl, setDeletingUrl] = useState<Url | null>(null);

  // Copy State
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Stats State
  const [statsShortCode, setStatsShortCode] = useState<string | null>(null);
  const { data: statsData } = useGetUrlStats(statsShortCode || "");

  const urls =
    data?.data.map((url) => ({
      id: url._id,
      alias: url.shortCode,
      shortUrl: `${import.meta.env.VITE_API_BASE_URL}/api/url/${url.shortCode}`,
      originalUrl: url.originalUrl,
      clicks: url.clickCount,
      expiryDate: url.expiresAt,
      createdAt: url.createdAt,
      status: (url.expiresAt && new Date(url.expiresAt) < new Date() ? "expired" : "active") as "active" | "expired",
    })) ?? [];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (e) {
      console.error('Copy failed', e);
    }
  };

  const handleOpenEdit = (url: Url) => {
    setEditingUrl(url);
    setEditOriginalUrl(url.originalUrl);
    setEditExpiryDate(url.expiryDate || '');
    setEditError(null);
  };

  const handleSaveEdit = async () => {
    if (!editingUrl) return;
    setEditError(null);

    let cleanUrl = editOriginalUrl.trim();
    if (!cleanUrl) {
      setEditError('Target URL cannot be empty');
      return;
    }

    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = 'https://' + cleanUrl;
    }

    try {
      new URL(cleanUrl);
    } catch (_) {
      setEditError('Please enter a valid URL');
      return;
    }

    try {
      await updateUrlMutation.mutateAsync({
        shortCode: editingUrl.alias,
        data: {
          originalUrl: cleanUrl,
          expiresAt: editExpiryDate
            ? new Date(`${editExpiryDate}T23:59:59.999Z`).toISOString()
            : undefined,
        },
      });
      setEditingUrl(null);
    } catch (err: any) {
      setEditError(err.response?.data?.message || 'Failed to update URL');
    }
  };

  const handleDelete = async (url: Url) => {
    setDeletingUrl(null);
    try {
      await deleteUrlMutation.mutateAsync(url.alias);
    } catch (err) {
      console.error('Failed to delete URL', err);
    }
  };

  // Filter links
  const filteredUrls = urls.filter(url => {
    const matchesSearch =
      url.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
      url.alias.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' ||
      url.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        Failed to load URLs
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header Summary */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">My Shortened URLs</h1>
            <p className="text-slate-500 text-sm mt-1">Manage, edit, delete, and test your active short links</p>
          </div>

          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm text-sm text-slate-600">
            <div>Total Links: <span className="font-bold text-slate-800">{urls.length}</span></div>
            <div className="h-4 w-px bg-slate-200"></div>
            <div>Active: <span className="font-bold text-emerald-600">{urls.filter(u => u.status === 'active').length}</span></div>
          </div>
        </div>

        {/* Controls: Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
          {/* Search bar */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-2xl bg-slate-50/50 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all-custom"
              placeholder="Search by alias or destination URL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Status filtering tabs */}
          <div className="flex bg-slate-100 p-1 rounded-2xl select-none">
            {(['all', 'active', 'expired'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all-custom cursor-pointer ${statusFilter === status
                  ? 'bg-white text-emerald-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
                  }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* URL List Container */}
        {filteredUrls.length > 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Short Link</th>
                    <th className="px-6 py-4">Original Destination</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Clicks</th>
                    <th className="px-6 py-4">Expiry Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredUrls.map((url) => (
                    <tr key={url.id} className="hover:bg-slate-50/30 transition-colors">

                      {/* Short Link Cell */}
                      <td className="px-6 py-4.5 font-bold text-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-700 font-sans tracking-wide">
                            {url.shortUrl}
                          </span>
                          <button
                            onClick={() => handleCopy(url.id, url.shortUrl)}
                            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-all-custom cursor-pointer"
                            title="Copy link"
                          >
                            {copiedId === url.id ? (
                              <Check className="h-4 w-4 text-emerald-600" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Destination URL Cell */}
                      <td className="px-6 py-4.5 max-w-xs xl:max-w-md">
                        <div className="flex items-center gap-1.5 group">
                          <a
                            href={url.originalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-500 hover:text-emerald-600 font-medium truncate block select-all"
                            title={url.originalUrl}
                          >
                            {url.originalUrl}
                          </a>
                          <ExternalLink className="h-3.5 w-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </td>

                      {/* Status badge Cell */}
                      <td className="px-6 py-4.5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold leading-4 select-none ${url.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                          }`}>
                          {url.status === 'active' ? 'Active' : 'Expired'}
                        </span>
                      </td>

                      {/* Click counts Cell */}
                      <td className="px-6 py-4.5">
                        <button
                          onClick={() => setStatsShortCode(url.alias)}
                          className="font-semibold text-slate-700 hover:text-emerald-600 hover:underline cursor-pointer"
                          title="View stats"
                        >
                          {url.clicks.toLocaleString()}
                        </button>
                      </td>

                      {/* Expiration Cell */}
                      <td className="px-6 py-4.5 text-slate-500 font-medium">
                        {url.expiryDate ? (
                          <span className={url.status === 'expired' ? 'text-rose-600 flex items-center gap-1 font-bold' : ''}>
                            {url.status === 'expired' && <AlertTriangle className="h-3.5 w-3.5 inline" />}
                            {new Date(url.expiryDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Indefinite</span>
                        )}
                      </td>

                        {/* Row Actions */}
                      <td className="px-6 py-4.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => window.open(url.shortUrl, '_blank')}
                            className="p-2 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 rounded-xl transition-all-custom cursor-pointer"
                            title="Redirect to original URL"
                            disabled={url.status === 'expired'}
                          >
                            <Play className={`h-4.5 w-4.5 ${url.status === 'expired' ? 'opacity-20 hover:text-slate-400' : 'fill-current'}`} />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(url)}
                            className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-xl transition-all-custom cursor-pointer"
                            title="Edit short link options"
                          >
                            <Edit2 className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => setDeletingUrl(url)}
                            className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-all-custom cursor-pointer"
                            title="Delete link"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List View (collapses neatly) */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredUrls.map((url) => (
                <div key={url.id} className="p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="text-emerald-700 font-bold text-base block tracking-wide">
                        {url.shortUrl}
                      </span>
                      <a
                        href={url.originalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-slate-400 hover:text-emerald-600 block max-w-[200px] truncate"
                      >
                        {url.originalUrl}
                      </a>
                    </div>
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold leading-5 ${url.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                      }`}>
                      {url.status === 'active' ? 'Active' : 'Expired'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-2xl text-xs font-medium text-slate-500">
                    <div>
                      Clicks:{' '}
                      <button
                        onClick={() => setStatsShortCode(url.alias)}
                        className="font-bold text-slate-700 hover:text-emerald-600 hover:underline cursor-pointer"
                        title="View stats"
                      >
                        {url.clicks}
                      </button>
                    </div>
                    <div>
                      Expiry:{' '}
                      <span className={`font-bold ${url.status === 'expired' ? 'text-rose-600' : 'text-slate-700'}`}>
                        {url.expiryDate ? url.expiryDate : 'Indefinite'}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => handleCopy(url.id, url.shortUrl)}
                      className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl cursor-pointer text-xs transition-all-custom"
                    >
                      {copiedId === url.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy
                    </button>
                    <button
                      onClick={() => window.open(url.shortUrl, '_blank')}
                      className="flex-1 flex items-center justify-center gap-1 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-xl cursor-pointer text-xs transition-all-custom"
                      disabled={url.status === 'expired'}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Open
                    </button>
                    <button
                      onClick={() => handleOpenEdit(url)}
                      className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-xl cursor-pointer"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeletingUrl(url)}
                      className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        ) : (
          /* Empty Search or Links state */
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-12 text-center max-w-md mx-auto">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-700 text-lg mb-1">No shortened links found</h3>
            <p className="text-slate-400 text-sm mb-6">
              {searchTerm || statusFilter !== 'all'
                ? 'Try adjusting your search criteria or filtering constraints.'
                : "You haven't shortened any links yet."}
            </p>
            {searchTerm || statusFilter !== 'all' ? (
              <button
                onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl text-sm transition-all-custom cursor-pointer"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={() => { }}
                className="py-2.5 px-5 bg-brand-green hover:bg-brand-green-hover text-white font-semibold rounded-xl text-sm transition-all-custom cursor-pointer"
              >
                Go Shorten URL
              </button>
            )}
          </div>
        )}

      </div>

      {/* Delete Confirmation Modal */}
      {deletingUrl && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100/50 p-6 sm:p-8 relative animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-slate-800 mb-2">Delete Short URL</h3>
            <p className="text-slate-500 text-sm mb-2">
              Are you sure you want to delete this short link?
            </p>
            <p className="text-emerald-700 font-bold text-sm mb-6 break-all">
              {deletingUrl.shortUrl}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingUrl(null)}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-2xl cursor-pointer text-sm transition-all-custom"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingUrl)}
                className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-2xl cursor-pointer text-sm shadow-md transition-all-custom"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Detail Modal */}
      {statsShortCode && statsData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-100/50 p-6 sm:p-8 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setStatsShortCode(null)}
              className="absolute top-4 right-4 p-2 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-all-custom cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 mb-6">
              <BarChart2 className="h-6 w-6 text-brand-green" />
              <h3 className="text-xl font-bold text-slate-800">URL Statistics</h3>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Short Code</span>
                <span className="text-emerald-700 font-bold text-sm">{statsData.data.shortCode}</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Destination URL</span>
                <span className="text-slate-600 text-sm break-all">{statsData.data.originalUrl}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100/50">
                  <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-1">Total Clicks</span>
                  <span className="text-2xl font-extrabold text-slate-800">{statsData.data.clickCount.toLocaleString()}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Last Accessed</span>
                  <span className="text-sm font-bold text-slate-700">
                    {statsData.data.leastAccessed
                      ? new Date(statsData.data.leastAccessed).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                      : 'Never'}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setStatsShortCode(null)}
              className="w-full mt-6 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-2xl cursor-pointer text-sm transition-all-custom"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Edit URL Modal Dialog */}
      {editingUrl && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100/50 p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">

            {/* Close Button */}
            <button
              onClick={() => setEditingUrl(null)}
              className="absolute top-4 right-4 p-2 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-full transition-all-custom cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-bold text-slate-800 mb-6">Edit Short URL</h3>

            <div className="space-y-5">
              {/* Short link status indicator */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100/50 flex flex-col text-xs gap-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider">Short Link Alias</span>
                <span className="text-emerald-700 font-bold text-sm">{editingUrl.shortUrl}</span>
              </div>

              {/* Destination URL Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Destination URL</label>
                <input
                  type="text"
                  className="block w-full px-4 py-3 border border-slate-200 rounded-2xl bg-slate-50/20 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white text-sm transition-all-custom"
                  value={editOriginalUrl}
                  onChange={(e) => setEditOriginalUrl(e.target.value)}
                  placeholder="https://your-long-website-url.com"
                />
              </div>

              {/* Expiry date picker */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Expiry Date</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Calendar className="h-4 w-4 text-emerald-600" />
                  </div>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-2xl bg-slate-50/20 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all-custom"
                    value={editExpiryDate}
                    onChange={(e) => setEditExpiryDate(e.target.value)}
                  />
                </div>
                <p className="text-[10px] text-slate-400 italic">Leave empty to keep the link active indefinitely.</p>
              </div>

              {/* Edit Error message */}
              {editError && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-semibold">
                  {editError}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setEditingUrl(null)}
                  className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-2xl cursor-pointer text-sm transition-all-custom"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="flex-1 py-3 px-4 bg-brand-green hover:bg-brand-green-hover text-white font-semibold rounded-2xl cursor-pointer text-sm shadow-md shadow-emerald-700/10 transition-all-custom"
                >
                  Save Changes
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
export default MyUrls;
