import React, { useState, useMemo } from 'react';
import { useGetAllUrl } from '@/hooks/useGetAllUrl';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart2, MousePointer, Link, Clock, ShieldAlert } from 'lucide-react';

export const Analytics: React.FC = () => {
  const { data, isLoading, error } = useGetAllUrl();
  const [selectedUrlId, setSelectedUrlId] = useState<string>('all');

  const urls = useMemo(() => {
    if (!data?.data) return [];
    return data.data.map(url => ({
      _id: url._id,
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      clickCount: url.clickCount,
      lastAccessed: url.lastAccessed,
      expiresAt: url.expiresAt,
      createdAt: url.createdAt,
      status: (url.expiresAt && new Date(url.expiresAt) < new Date() ? 'expired' : 'active') as 'active' | 'expired',
    }));
  }, [data]);

  const selectedUrl = urls.find(u => u._id === selectedUrlId);

  const stats = useMemo(() => {
    const filteredUrls = selectedUrlId === 'all' ? urls : urls.filter(u => u._id === selectedUrlId);
    const totalClicks = filteredUrls.reduce((sum, u) => sum + u.clickCount, 0);
    const uniqueLinks = filteredUrls.length;
    const activeLinks = filteredUrls.filter(u => u.status === 'active').length;
    const expiredLinks = uniqueLinks - activeLinks;
    const avgClicks = uniqueLinks > 0 ? Math.round(totalClicks / uniqueLinks) : 0;
    return { totalClicks, uniqueLinks, activeLinks, expiredLinks, avgClicks };
  }, [urls, selectedUrlId]);

  const clicksPerUrlData = useMemo(() => {
    const filtered = selectedUrlId === 'all' ? urls : urls.filter(u => u._id === selectedUrlId);
    return filtered.map(u => ({
      name: u.shortCode,
      Clicks: u.clickCount,
    }));
  }, [urls, selectedUrlId]);

  if (isLoading) {
    return (
      <div className="flex-1 bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-center items-center h-64 text-slate-500 font-semibold">
          Loading analytics...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-center items-center h-64 text-rose-600 font-semibold">
          Failed to load analytics data
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
              <BarChart2 className="h-8 w-8 text-brand-green" />
              Link Performance Analytics
            </h1>
            <p className="text-slate-500 text-sm mt-1">Real click metrics from your shortened links</p>
          </div>

          {urls.length > 0 && (
            <div className="w-full md:w-80 select-none">
              <label htmlFor="urlSelector" className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Select Link Filter
              </label>
              <select
                id="urlSelector"
                className="block w-full py-2.5 px-4 border border-slate-200 bg-white rounded-2xl text-sm font-semibold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all-custom"
                value={selectedUrlId}
                onChange={(e) => setSelectedUrlId(e.target.value)}
              >
                <option value="all">All Shortened Links Combined</option>
                {urls.map(url => (
                  <option key={url._id} value={url._id}>
                    /{url.shortCode} ({url.originalUrl.length > 40 ? url.originalUrl.slice(0, 40) + '...' : url.originalUrl})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Aggregate Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-emerald-50 text-emerald-700 rounded-2xl">
              <MousePointer className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Click Visits</span>
              <span className="text-3xl font-extrabold text-slate-800 leading-tight">
                {stats.totalClicks.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-emerald-50 text-emerald-700 rounded-2xl">
              <Link className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">URLs Counted</span>
              <span className="text-3xl font-extrabold text-slate-800 leading-tight">
                {stats.uniqueLinks.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-emerald-50 text-emerald-700 rounded-2xl">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Active Links</span>
              <span className="text-3xl font-extrabold text-emerald-600 leading-tight">
                {stats.activeLinks.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-4 bg-rose-50 text-rose-700 rounded-2xl">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Expired Links</span>
              <span className={`text-3xl font-extrabold leading-tight ${stats.expiredLinks > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                {stats.expiredLinks.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        {urls.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Chart 1: Clicks per URL Bar Chart */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <BarChart2 className="h-5 w-5 text-brand-green" />
                <h3 className="font-bold text-slate-700 text-base">
                  {selectedUrlId === 'all' ? 'Clicks per Short Link' : `Clicks for /${selectedUrl?.shortCode || ''}`}
                </h3>
              </div>
              <div className="h-72 w-full text-xs font-semibold">
                {clicksPerUrlData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={clicksPerUrlData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #f1f5f9' }}
                      />
                      <Bar dataKey="Clicks" radius={[8, 8, 0, 0]} barSize={selectedUrlId === 'all' ? 48 : 80} fill="#15803d" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400">No data available</div>
                )}
              </div>
            </div>

            {/* Chart 2: URL Details Panel */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Link className="h-5 w-5 text-brand-green" />
                <h3 className="font-bold text-slate-700 text-base">Link Details</h3>
              </div>
              {selectedUrlId !== 'all' && selectedUrl ? (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Short Code</span>
                    <span className="text-emerald-700 font-bold text-sm">/{selectedUrl.shortCode}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Destination</span>
                    <span className="text-slate-600 text-xs break-all">{selectedUrl.originalUrl}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100/50">
                      <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block mb-1">Clicks</span>
                      <span className="text-xl font-extrabold text-slate-800">{selectedUrl.clickCount}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status</span>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${selectedUrl.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {selectedUrl.status === 'active' ? 'Active' : 'Expired'}
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Last Accessed</span>
                    <span className="text-sm font-semibold text-slate-700">
                      {selectedUrl.lastAccessed
                        ? new Date(selectedUrl.lastAccessed).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                        : 'Never'}
                    </span>
                  </div>
                  {selectedUrl.expiresAt && (
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Expires</span>
                      <span className={`text-sm font-semibold ${selectedUrl.status === 'expired' ? 'text-rose-600' : 'text-slate-700'}`}>
                        {new Date(selectedUrl.expiresAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-slate-400 text-sm py-8">
                  Select a specific link from the filter above to see its details
                </div>
              )}
            </div>

            {/* Chart 3: Top URLs table */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm lg:col-span-3 space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <MousePointer className="h-5 w-5 text-brand-green" />
                <h3 className="font-bold text-slate-700 text-base">All Links Performance</h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      <th className="pb-3 pr-4">Short Link</th>
                      <th className="pb-3 pr-4">Destination</th>
                      <th className="pb-3 pr-4 text-right">Clicks</th>
                      <th className="pb-3 pr-4 text-right">Avg Clicks</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {urls.map(url => (
                      <tr key={url._id} className="hover:bg-slate-50/30 transition-colors">
                        <td className="py-3.5 pr-4">
                          <span className="font-bold text-emerald-700">/{url.shortCode}</span>
                        </td>
                        <td className="py-3.5 pr-4 max-w-xs">
                          <span className="text-slate-500 text-xs truncate block">{url.originalUrl}</span>
                        </td>
                        <td className="py-3.5 pr-4 text-right font-semibold text-slate-700">
                          {url.clickCount.toLocaleString()}
                        </td>
                        <td className="py-3.5 pr-4 text-right text-slate-500">
                          {stats.uniqueLinks > 0 ? Math.round(stats.totalClicks / stats.uniqueLinks).toLocaleString() : '0'}
                        </td>
                        <td className="py-3.5 text-right">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${url.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                            {url.status === 'active' ? 'Active' : 'Expired'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-16 text-center max-w-md mx-auto">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <MousePointer className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-700 text-lg mb-1">No links created yet</h3>
            <p className="text-slate-400 text-sm mb-6">
              Create your first shortened link to see analytics here.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
export default Analytics;
