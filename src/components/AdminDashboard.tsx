import React, { useState, useEffect, useCallback } from 'react';
import { API_BASE } from '../config/api';
import { businessConfig } from '../config/business';
import type { InquiryStatus } from '../types';
import {
  Tractor,
  Lock,
  LogOut,
  Download,
  RefreshCw,
  MessageCircle,
  Search,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';

const TOKEN_KEY = 'deore_tractor_admin_token';

interface OverviewStats {
  total_inquiries: number;
  new_inquiries: number;
  pending_confirmation: number;
  scheduled_inquiries: number;
  completed_inquiries: number;
  customers_count: number;
  pending_followups: number;
  whatsapp_provider: string;
  ai_enabled: boolean;
}

interface AdminInquiryRow {
  id: number;
  reference_code: string;
  customer_name: string;
  phone: string;
  village: string;
  service_id: string;
  service_name: string;
  area_or_duration: string;
  preferred_date: string;
  message: string;
  language: string;
  whatsapp_consent: boolean;
  status: InquiryStatus;
  owner_notes: string;
  created_at: string;
}

interface CustomerRow {
  id: number;
  name: string;
  phone: string;
  village: string;
  whatsapp_consent: boolean;
  inquiry_count: number;
  last_inquiry_at: string;
}

interface NotificationRow {
  id: number;
  inquiry_id: number;
  reference_code: string;
  customer_name: string;
  channel: string;
  status: string;
  message_text: string;
  created_at: string;
  sent_at?: string | null;
}

const STATUS_OPTIONS: Array<{ value: InquiryStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'pending_confirmation', label: 'Pending Confirmation' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const AdminDashboard: React.FC<{ onBackToSite: () => void }> = ({ onBackToSite }) => {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState<'inquiries' | 'customers' | 'notifications'>('inquiries');
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [inquiries, setInquiries] = useState<AdminInquiryRow[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [notesDraft, setNotesDraft] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState('');

  const [refreshTick, setRefreshTick] = useState(0);

  const authHeaders = useCallback(
    (tk: string = token): Record<string, string> => ({
      Authorization: `Bearer ${tk}`,
    }),
    [token]
  );

  const handleLogout = useCallback(async () => {
    if (token) {
      try {
        await fetch(`${API_BASE}/api/admin/logout`, {
          method: 'POST',
          headers: authHeaders(token),
        });
      } catch {
        // ignore
      }
    }
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
    setOverview(null);
  }, [authHeaders, token]);

  const loadData = useCallback(() => {
    setRefreshTick((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const params = new URLSearchParams();
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (searchQuery.trim()) params.set('q', searchQuery.trim());

        const [ovR, inqR, custR, notifR] = await Promise.all([
          fetch(`${API_BASE}/api/admin/overview`, { headers: authHeaders() }),
          fetch(`${API_BASE}/api/admin/inquiries?${params.toString()}`, { headers: authHeaders() }),
          fetch(`${API_BASE}/api/admin/customers`, { headers: authHeaders() }),
          fetch(`${API_BASE}/api/admin/notifications`, { headers: authHeaders() }),
        ]);

        if (cancelled) return;

        if (ovR.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY);
          setToken('');
          return;
        }

        const [ovData, inqData, custData, notifData] = await Promise.all([
          ovR.json(),
          inqR.json(),
          custR.json(),
          notifR.json(),
        ]);
        if (cancelled) return;

        setOverview(ovData);
        setInquiries(inqData.inquiries || []);
        setCustomers(custData.customers || []);
        setNotifications(notifData.notifications || []);

        const nextDrafts: Record<number, string> = {};
        for (const row of inqData.inquiries || []) {
          nextDrafts[row.id] = row.owner_notes || '';
        }
        setNotesDraft(nextDrafts);
      } catch {
        if (!cancelled) {
          setFeedback('Failed to load dashboard data. Ensure backend server is running.');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authHeaders, refreshTick, searchQuery, statusFilter, token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);
    try {
      const resp = await fetch(`${API_BASE}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setLoginError(data.detail || 'Invalid credentials.');
        return;
      }
      sessionStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setPassword('');
    } catch {
      setLoginError('Cannot connect to backend server.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateInquiry = async (id: number, status: InquiryStatus, owner_notes: string) => {
    setFeedback('');
    const resp = await fetch(`${API_BASE}/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, owner_notes }),
    });
    if (resp.ok) {
      setFeedback('Inquiry updated.');
      loadData();
    }
  };

  const handleOpenWaLink = async (inquiryId: number) => {
    const resp = await fetch(`${API_BASE}/api/admin/inquiries/${inquiryId}/wa-link`, {
      headers: authHeaders(),
    });
    if (!resp.ok) return;
    const data = await resp.json();
    if (data.wa_url) {
      window.open(data.wa_url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleMarkFollowupSent = async (notificationId: number) => {
    const resp = await fetch(`${API_BASE}/api/admin/notifications/${notificationId}/mark-sent`, {
      method: 'POST',
      headers: authHeaders(),
    });
    if (resp.ok) loadData();
  };

  const handleDownloadCsv = async () => {
    const resp = await fetch(`${API_BASE}/api/admin/inquiries/csv`, {
      headers: authHeaders(),
    });
    if (!resp.ok) return;
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'deore_tractor_inquiries.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-cream-50 text-agri-950">
      <header className="bg-agri-950 text-white py-3.5 px-4 sm:px-6 border-b border-agri-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amberGold-400 text-agri-950 flex items-center justify-center">
              <Tractor className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold">{businessConfig.businessName.en} — Admin</h1>
              <p className="text-[11px] text-agri-300">Khupkheda, Baglan, Nashik</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-agri-800 hover:bg-agri-700 text-xs font-semibold text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Website</span>
            </button>
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-xs font-semibold text-white"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {!token ? (
          <div className="max-w-md mx-auto bg-white rounded-2xl p-6 sm:p-8 border border-agri-200 shadow-card mt-8">
            <div className="flex items-center gap-2.5 mb-2">
              <Lock className="w-5 h-5 text-agri-800" />
              <h2 className="text-xl font-extrabold text-agri-950">Owner Admin Login</h2>
            </div>
            <p className="text-xs text-agri-700 mb-5">
              Sign in with the credentials configured in <code>backend/.env</code>. Always use HTTPS in production.
            </p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="adm-user" className="block text-xs font-bold text-agri-900 mb-1">Username</label>
                <input
                  id="adm-user"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-agri-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-pw" className="block text-xs font-bold text-agri-900 mb-1">Password</label>
                <input
                  id="adm-pw"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-agri-300 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-agri-800 hover:bg-agri-900 text-white font-bold text-sm"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              {loginError && <p className="text-xs font-bold text-red-700">{loginError}</p>}
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overview Metrics */}
            {overview && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Total Inquiries', val: overview.total_inquiries },
                  { label: 'New', val: overview.new_inquiries },
                  { label: 'Pending Confirm', val: overview.pending_confirmation },
                  { label: 'Scheduled', val: overview.scheduled_inquiries },
                  { label: 'Completed', val: overview.completed_inquiries },
                  { label: 'Customers', val: overview.customers_count },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-xl p-4 border border-agri-200 shadow-sm">
                    <p className="text-xs text-agri-700 font-semibold">{stat.label}</p>
                    <p className="text-2xl font-extrabold text-agri-950 mt-1">{stat.val}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Tabs & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(['inquiries', 'customers', 'notifications'] as const).map((tName) => (
                  <button
                    key={tName}
                    type="button"
                    onClick={() => setTab(tName)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border capitalize ${
                      tab === tName
                        ? 'bg-agri-800 text-white border-agri-800'
                        : 'bg-white text-agri-900 border-agri-200'
                    }`}
                  >
                    {tName === 'notifications' ? 'Follow-Up & Notifications' : tName}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={loadData}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-agri-300 text-xs font-bold text-agri-900 hover:bg-agri-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {feedback && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{feedback}</span>
              </div>
            )}

            {tab === 'inquiries' && (
              <div className="bg-white rounded-2xl border border-agri-200 shadow-soft p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap gap-3">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 text-agri-600 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, phone, village, reference..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-agri-300 text-sm"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-agri-300 text-sm bg-white"
                    aria-label="Filter by status"
                  >
                    <option value="all">All Statuses</option>
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-agri-200 text-agri-700 text-xs uppercase">
                        <th className="py-2.5 pr-3">Ref</th>
                        <th className="py-2.5 pr-3">Customer</th>
                        <th className="py-2.5 pr-3">Village</th>
                        <th className="py-2.5 pr-3">Service &amp; Scope</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 pr-3">Owner Notes</th>
                        <th className="py-2.5">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-agri-700">No inquiries found.</td>
                        </tr>
                      ) : (
                        inquiries.map((inq) => (
                          <tr key={inq.id} className="border-b border-agri-100 align-top">
                            <td className="py-3 pr-3 font-mono font-bold text-xs">{inq.reference_code}</td>
                            <td className="py-3 pr-3">
                              <div className="font-bold text-agri-950">{inq.customer_name}</div>
                              <div className="text-xs text-agri-700">{inq.phone}</div>
                              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-agri-50 border border-agri-200">
                                WA Consent: {inq.whatsapp_consent ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td className="py-3 pr-3">{inq.village}</td>
                            <td className="py-3 pr-3">
                              <div className="font-semibold">{inq.service_name}</div>
                              <div className="text-xs text-agri-700">
                                {[inq.area_or_duration, inq.preferred_date].filter(Boolean).join(' • ') || '-'}
                              </div>
                              {inq.message && <div className="text-xs text-agri-600 mt-1">{inq.message}</div>}
                            </td>
                            <td className="py-3 pr-3">
                              <select
                                value={inq.status}
                                onChange={(e) =>
                                  handleUpdateInquiry(
                                    inq.id,
                                    e.target.value as InquiryStatus,
                                    notesDraft[inq.id] ?? inq.owner_notes ?? ''
                                  )
                                }
                                className="px-2 py-1.5 rounded-lg border border-agri-300 text-xs font-semibold bg-white"
                              >
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 pr-3 min-w-[180px]">
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={notesDraft[inq.id] ?? ''}
                                  onChange={(e) =>
                                    setNotesDraft((prev) => ({ ...prev, [inq.id]: e.target.value }))
                                  }
                                  placeholder="Notes..."
                                  className="flex-1 px-2 py-1 rounded border border-agri-300 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateInquiry(inq.id, inq.status, notesDraft[inq.id] ?? '')
                                  }
                                  className="px-2 py-1 rounded bg-agri-800 text-white text-xs font-bold"
                                >
                                  Save
                                </button>
                              </div>
                            </td>
                            <td className="py-3">
                              <button
                                type="button"
                                onClick={() => handleOpenWaLink(inq.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'customers' && (
              <div className="bg-white rounded-2xl border border-agri-200 shadow-soft p-4 sm:p-6 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-agri-200 text-agri-700 text-xs uppercase">
                      <th className="py-2.5 pr-3">Name</th>
                      <th className="py-2.5 pr-3">Phone</th>
                      <th className="py-2.5 pr-3">Village</th>
                      <th className="py-2.5 pr-3">WA Consent</th>
                      <th className="py-2.5">Inquiries</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c.id} className="border-b border-agri-100">
                        <td className="py-3 pr-3 font-bold">{c.name}</td>
                        <td className="py-3 pr-3">{c.phone}</td>
                        <td className="py-3 pr-3">{c.village}</td>
                        <td className="py-3 pr-3">{c.whatsapp_consent ? 'Yes' : 'No'}</td>
                        <td className="py-3 font-bold">{c.inquiry_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'notifications' && (
              <div className="bg-white rounded-2xl border border-agri-200 shadow-soft p-4 sm:p-6 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-agri-200 text-agri-700 text-xs uppercase">
                      <th className="py-2.5 pr-3">Ref</th>
                      <th className="py-2.5 pr-3">Customer</th>
                      <th className="py-2.5 pr-3">Channel</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 pr-3">Message</th>
                      <th className="py-2.5">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notifications.map((n) => (
                      <tr key={n.id} className="border-b border-agri-100 align-top">
                        <td className="py-3 pr-3 font-mono font-bold text-xs">{n.reference_code}</td>
                        <td className="py-3 pr-3">{n.customer_name}</td>
                        <td className="py-3 pr-3">{n.channel}</td>
                        <td className="py-3 pr-3 font-bold">{n.status}</td>
                        <td className="py-3 pr-3 max-w-md text-xs text-agri-800">{n.message_text}</td>
                        <td className="py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenWaLink(n.inquiry_id)}
                              className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-bold"
                            >
                              Send WA
                            </button>
                            {n.status !== 'sent' && (
                              <button
                                type="button"
                                onClick={() => handleMarkFollowupSent(n.id)}
                                className="px-2.5 py-1 rounded bg-agri-800 text-white text-xs font-bold"
                              >
                                Mark Sent
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
