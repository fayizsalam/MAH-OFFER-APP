import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  LayoutDashboard,
  ClipboardEdit,
  FileBarChart2,
  Users,
  Plus,
  Edit3,
  Trash2,
  Banknote,
  Receipt,
  Lock,
  ShieldCheck,
  Eye,
  LogOut,
  Search,
  ArrowUp,
  X,
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Reports from './components/Reports';
import UserManagementTab from './components/UserManagementTab';
import {
  PledgeFormModal,
  InstallmentModal,
  ReceiptModal,
  DeleteConfirmModal,
} from './components/Modals';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDisplayDate = (value) => {
  if (!value) return '-';
  const str = String(value).trim();

  const dmyMatch = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(str);
  if (dmyMatch) {
    return `${dmyMatch[1]}-${dmyMatch[2]}-${dmyMatch[3]}`;
  }

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }

  const dt = new Date(str);
  if (Number.isNaN(dt.getTime())) return str;

  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const toDateInputValue = (value) => {
  if (!value) return '';
  const str = String(value).trim();

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;

  const dmyMatch = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(str);
  if (dmyMatch) return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;

  const dt = new Date(str);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toISOString().slice(0, 10);
};

const getPaymentId = (payment, index) =>
  payment?._id || payment?.id || `payment-${index}`;

const getPaymentReceiptNo = (payment, index) =>
  String(
    payment?.receiptNo ||
      payment?.receiptNumber ||
      payment?.receipt ||
      `RCPT-${index + 1}`
  ).trim();

const InstallmentEditModal = ({ isOpen, onClose, pledge, onSave, saving }) => {
  const payments = useMemo(
    () => (Array.isArray(pledge?.payments) ? pledge.payments : []),
    [pledge]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [receiptNo, setReceiptNo] = useState('');
  const [error, setError] = useState('');

  const loadPaymentIntoForm = useCallback(
    (idx) => {
      const pmt = payments[idx];
      setSelectedIndex(idx);
      setAmount(pmt?.amount != null ? String(pmt.amount) : '');
      setDate(toDateInputValue(pmt?.date || pmt?.paymentDate));
      setReceiptNo(pmt ? getPaymentReceiptNo(pmt, idx) : '');
      setError('');
    },
    [payments]
  );

  useEffect(() => {
    if (!isOpen) return;
    const lastIdx = payments.length > 0 ? payments.length - 1 : 0;
    loadPaymentIntoForm(lastIdx);
  }, [isOpen, pledge, payments, loadPaymentIntoForm]);

  if (!isOpen || !pledge) return null;

  const activePayment = payments[selectedIndex] || null;
  const activePaymentId = activePayment?._id || activePayment?.id;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    const trimmedReceipt = receiptNo.trim();

    if (!activePayment) {
      setError('No saved installment found on this pledge.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter a valid received amount greater than 0.');
      return;
    }
    if (!date) {
      setError('Please select a valid payment date.');
      return;
    }
    if (!trimmedReceipt) {
      setError('Receipt number cannot be empty.');
      return;
    }

    setError('');
    try {
      await onSave(pledge._id, activePaymentId, selectedIndex, {
        amount: numericAmount,
        date,
        paymentDate: date,
        receiptNo: trimmedReceipt,
        receiptNumber: trimmedReceipt,
      });
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err.message ||
          'Failed to update saved receipt.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-receipt-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 p-4"
    >
      <div className="flex min-h-full items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2
                id="edit-receipt-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Modify Saved Receipt
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Donor:{' '}
                <span className="font-semibold text-slate-700">{pledge.donorName}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {payments.length > 0 && (
              <div>
                <label
                  htmlFor="installment-select"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Select Saved Receipt / Installment
                </label>
                <select
                  id="installment-select"
                  value={selectedIndex}
                  onChange={(e) => loadPaymentIntoForm(Number(e.target.value))}
                  className="w-full min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  {payments.map((pmt, idx) => (
                    <option key={getPaymentId(pmt, idx)} value={idx}>
                      #{idx + 1} · {getPaymentReceiptNo(pmt, idx)} ·{' '}
                      {formatCurrency(pmt.amount)} ·{' '}
                      {formatDisplayDate(pmt.date || pmt.paymentDate)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="receipt-number-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Receipt Number
              </label>
              <input
                id="receipt-number-input"
                type="text"
                value={receiptNo}
                onChange={(e) => setReceiptNo(e.target.value)}
                required
                placeholder="e.g. RCPT-1042"
                className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="received-amount-input"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Received Amount (INR)
                </label>
                <input
                  id="received-amount-input"
                  type="number"
                  min="1"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="payment-date-input"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Receipt / Payment Date
                </label>
                <input
                  id="payment-date-input"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="min-h-10 px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-10 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const LoginGate = ({ onLogin, loggingIn }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await onLogin({ username: username.trim().toLowerCase(), password });
    } catch (err) {
      setError(
        err?.response?.data?.message || err.message || 'Invalid username or password.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-emerald-50/40 flex items-center justify-center p-4 sm:p-6">
  <div className="w-full max-w-md rounded-2xl bg-white shadow-xl shadow-slate-200/70 border border-slate-200/80 overflow-hidden">
    {/* Clean White Brand Header */}
    <div className="pt-2.5 pb-1.5 sm:pt-5 sm:pb-3 px-4 sm:px-6 bg-white flex flex-col items-center">
  <div className="h-12 sm:h-20 flex items-center justify-center overflow-hidden">
    <img
      src="/wisdom islamic org.png"
      alt="Wisdom Islamic Organization"
      className="h-32 sm:h-32 w-auto max-w-none object-contain -translate-y-2.5 sm:-translate-y-4"
    />
  </div>
</div>

    {/* Emerald Title Banner */}
    <div className="px-5 py-3.5 sm:px-6 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-700 text-white text-center shadow-inner">
      <div className="flex items-center justify-center gap-2">
        <Lock className="w-4 h-4 text-emerald-200 shrink-0" />
        <h1 className="text-sm sm:text-base font-bold tracking-tight">
          Masjid Al Hikma — Extension Fund
        </h1>
      </div>
    </div>

    {/* Login Form */}
    <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2.5 text-xs font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoComplete="username"
          placeholder="Enter username"
          className="w-full min-h-11 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-all"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          placeholder="Enter password"
          className="w-full min-h-11 rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 focus:outline-none transition-all"
        />
      </div>

      <button
        type="submit"
        disabled={loggingIn}
        className="w-full min-h-11 mt-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-800 hover:to-teal-800 shadow-sm shadow-emerald-700/20 disabled:opacity-50 transition-all cursor-pointer"
      >
        {loggingIn ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  </div>
</div>
  );
};

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [pledges, setPledges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [bannerSuccess, setBannerSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [token, setToken] = useState(() => localStorage.getItem('masjid_auth_token') || '');
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('masjid_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [checkingSession, setCheckingSession] = useState(() =>
    Boolean(localStorage.getItem('masjid_auth_token'))
  );
  const [loggingIn, setLoggingIn] = useState(false);

  const [pledgeModalOpen, setPledgeModalOpen] = useState(false);
  const [editingPledge, setEditingPledge] = useState(null);
  const [savingPledge, setSavingPledge] = useState(false);

  const [installmentTarget, setInstallmentTarget] = useState(null);
  const [savingInstallment, setSavingInstallment] = useState(false);

  const [receiptEditTarget, setReceiptEditTarget] = useState(null);
  const [savingReceiptEdit, setSavingReceiptEdit] = useState(false);

  const [receiptData, setReceiptData] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingPledge, setDeletingPledge] = useState(false);

  const isAuthenticated = Boolean(token && currentUser);
  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    if (!isAdmin && (activeTab === 'users' || activeTab === 'updations')) {
      setActiveTab('dashboard');
    }
  }, [isAdmin, activeTab]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const clearSession = useCallback(() => {
    setToken('');
    setCurrentUser(null);
    setPledges([]);
    localStorage.removeItem('masjid_auth_token');
    localStorage.removeItem('masjid_auth_user');
  }, []);

  useEffect(() => {
    if (!token) {
      setCheckingSession(false);
      return;
    }
    let active = true;
    setCheckingSession(true);
    axios
      .get(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!active) return;
        const user = res.data?.user || res.data;
        if (user && (user.role === 'admin' || user.role === 'viewer')) {
          setCurrentUser(user);
          localStorage.setItem('masjid_auth_user', JSON.stringify(user));
        } else {
          clearSession();
        }
      })
      .catch(() => {
        if (!active) return;
        clearSession();
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [token, clearSession]);

  const fetchPledges = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setBannerError('');
    try {
      const res = await axios.get(`${API_BASE}/pledges`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.pledges || res.data?.data || [];
      setPledges(list);
    } catch (err) {
      if (err?.response?.status === 401) {
        clearSession();
        return;
      }
      setBannerError(
        err?.response?.data?.message ||
          'Unable to load pledges from backend. Verify the API server is running.'
      );
    } finally {
      setLoading(false);
    }
  }, [token, clearSession]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPledges();
    }
  }, [isAuthenticated, fetchPledges]);

  const handleLogin = async ({ username, password }) => {
    setLoggingIn(true);
    try {
      const res = await axios.post(`${API_BASE}/auth/login`, { username, password });
      const { token: nextToken, user } = res.data || {};
      if (!nextToken || !user || !['admin', 'viewer'].includes(user.role)) {
        throw new Error('Login response missing valid user role.');
      }
      setToken(nextToken);
      setCurrentUser(user);
      setActiveTab('dashboard');
      localStorage.setItem('masjid_auth_token', nextToken);
      localStorage.setItem('masjid_auth_user', JSON.stringify(user));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleOpenCreatePledge = () => {
    if (!isAdmin) return;
    setEditingPledge(null);
    setPledgeModalOpen(true);
  };

  const handleOpenEditPledge = (pledge) => {
    if (!isAdmin) return;
    setEditingPledge(pledge);
    setPledgeModalOpen(true);
  };

  const handleSavePledge = async (payload) => {
    if (!isAdmin) return;
    setSavingPledge(true);
    setBannerSuccess('');
    try {
      if (editingPledge?._id) {
        await axios.put(`${API_BASE}/pledges/${editingPledge._id}`, payload, {
          headers: authHeaders,
        });
      } else {
        await axios.post(`${API_BASE}/pledges`, payload, {
          headers: authHeaders,
        });
      }
      await fetchPledges();
      setBannerSuccess(editingPledge ? 'Pledge updated.' : 'Pledge created.');
    } finally {
      setSavingPledge(false);
    }
  };

  const handleRecordInstallment = async (pledgeId, paymentPayload) => {
    if (!isAdmin) return;
    setSavingInstallment(true);
    setBannerSuccess('');
    try {
      const res = await axios.post(
        `${API_BASE}/pledges/${pledgeId}/payments`,
        paymentPayload,
        { headers: authHeaders }
      );
      await fetchPledges();

      const updatedPledge =
        res.data?.pledge ||
        (res.data?._id ? res.data : null) ||
        pledges.find((p) => p._id === pledgeId) ||
        null;
      const createdPayment =
        res.data?.payment ||
        (Array.isArray(updatedPledge?.payments) && updatedPledge.payments.length > 0
          ? updatedPledge.payments[updatedPledge.payments.length - 1]
          : {
              receiptNo: `RCPT-${Date.now().toString().slice(-6)}`,
              ...paymentPayload,
            });

      if (updatedPledge) {
        setReceiptData({ pledge: updatedPledge, payment: createdPayment });
      }
    } finally {
      setSavingInstallment(false);
    }
  };

  const handleSaveReceiptChanges = async (
    pledgeId,
    paymentId,
    paymentIndex,
    updates
  ) => {
    if (!isAdmin) return;
    setSavingReceiptEdit(true);
    setBannerSuccess('');
    try {
      const targetPledge = pledges.find((p) => p._id === pledgeId);
      const existingPayments = Array.isArray(targetPledge?.payments)
        ? targetPledge.payments
        : [];
      const nextPayments = existingPayments.map((pmt, idx) =>
        idx === paymentIndex ? { ...pmt, ...updates } : pmt
      );
      const nextReceivedAmount = nextPayments.reduce(
        (sum, pmt) => sum + Number(pmt?.amount || 0),
        0
      );
      const offerAmount = Number(targetPledge?.offerAmount || 0);
      const nextStatus =
        offerAmount > 0 && nextReceivedAmount >= offerAmount
          ? 'Paid'
          : nextReceivedAmount > 0
          ? 'Partial'
          : 'Pending';

      if (paymentId) {
        await axios.patch(
          `${API_BASE}/pledges/${pledgeId}/payments/${paymentId}`,
          {
            ...updates,
            receivedAmount: nextReceivedAmount,
            status: nextStatus,
          },
          { headers: authHeaders }
        );
      } else {
        await axios.put(
          `${API_BASE}/pledges/${pledgeId}`,
          {
            payments: nextPayments,
            receivedAmount: nextReceivedAmount,
            status: nextStatus,
          },
          { headers: authHeaders }
        );
      }

      await fetchPledges();
      setBannerSuccess(`Updated receipt ${updates.receiptNo}.`);
    } finally {
      setSavingReceiptEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin || !deleteTarget?._id) return;
    setDeletingPledge(true);
    setBannerSuccess('');
    try {
      await axios.delete(`${API_BASE}/pledges/${deleteTarget._id}`, {
        headers: authHeaders,
      });
      setDeleteTarget(null);
      await fetchPledges();
      setBannerSuccess('Pledge deleted.');
    } finally {
      setDeletingPledge(false);
    }
  };

  const filteredUpdations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return pledges;
    return pledges.filter(
      (p) =>
        String(p.donorName || '').toLowerCase().includes(q) ||
        String(p.mobile || '').toLowerCase().includes(q) ||
        String(p.status || '').toLowerCase().includes(q)
    );
  }, [pledges, searchTerm]);

  const navItems = useMemo(() => {
    const items = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ...(isAdmin
        ? [{ id: 'updations', label: 'Updations', icon: ClipboardEdit }]
        : []),
      { id: 'reports', label: 'Reports', icon: FileBarChart2 },
      ...(isAdmin ? [{ id: 'users', label: 'Users', icon: Users }] : []),
    ];
    return items;
  }, [isAdmin]);

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-sm text-slate-500">
        Loading session... Please wait
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginGate onLogin={handleLogin} loggingIn={loggingIn} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs no-print">
        <div className="h-1 bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-500" />

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ring-2 ring-emerald-600/20 shrink-0">
              <img
    src="/WIO_logo.png"
    alt="Masjid Al Hikma Logo"
    className="w-full h-full object-contain scale-150"
  />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight truncate">
                  Masjid Al Hikma
                </h1>
                <span className="hidden sm:inline-block rounded-md bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800">
                  Extension Fund
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                Chunkam, Pirayiri, Palakkad
              </p>
            </div>
          </div>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-1 rounded-xl bg-slate-100/90 p-1 border border-slate-200/70 shrink-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? 'bg-white text-emerald-800 shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      active ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isAdmin ? (
              <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Admin · {currentUser?.name || 'Admin'}
              </span>
            ) : (
              <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                Viewer · {currentUser?.name || 'Viewer'}
              </span>
            )}
            <button
              type="button"
              onClick={clearSession}
              className="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200/90 shadow-xs hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div
          aria-label="Mobile Navigation"
          className="flex md:hidden border-t border-slate-100 px-2.5 sm:px-4 py-1.5 gap-1.5 bg-slate-50/90 overflow-x-auto"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex-1 min-w-fit min-h-9 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-600 bg-white border border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-28 md:pt-20 pb-6 print:pt-0 print:pb-0 space-y-4 sm:space-y-6 print:space-y-0">
        {bannerSuccess && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center justify-between gap-2 no-print">
            <span>{bannerSuccess}</span>
            <button
              type="button"
              onClick={() => setBannerSuccess('')}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {bannerError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 no-print">
            {bannerError}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 text-center text-sm text-slate-500">
            Loading fund records...
          </div>
        ) : activeTab === 'dashboard' ? (
          <Dashboard pledges={pledges} onSelectTab={setActiveTab} />
        ) : activeTab === 'reports' ? (
          <Reports pledges={pledges} />
        ) : activeTab === 'users' && isAdmin ? (
          <UserManagementTab authHeaders={authHeaders} apiBase={API_BASE} />
        ) : activeTab === 'updations' && isAdmin ? (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 no-print">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900">
                  Pledge Updations &amp; Installments
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Admin access active: create pledges, record installments, edit saved receipts, or delete.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search donor or mobile..."
                    className="w-full min-h-10 pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleOpenCreatePledge}
                  className="w-full sm:w-auto min-h-10 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  New Pledge
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              {filteredUpdations.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No donor pledges match your view.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                        <th className="py-3 px-4">Donor</th>
                        <th className="py-3 px-4">Offer / Due</th>
                        <th className="py-3 px-4 text-right">Pledged</th>
                        <th className="py-3 px-4 text-right">Received</th>
                        <th className="py-3 px-4 text-right">Balance</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right no-print">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredUpdations.map((pledge) => {
                        const balance = Math.max(
                          0,
                          Number(pledge.offerAmount || 0) - Number(pledge.receivedAmount || 0)
                        );
                        const payments = Array.isArray(pledge.payments)
                          ? pledge.payments
                          : [];
                        const latestPayment =
                          payments.length > 0 ? payments[payments.length - 1] : null;

                        return (
                          <tr key={pledge._id} className="hover:bg-slate-50">
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-900">{pledge.donorName}</div>
                              <div className="text-xs text-slate-500">{pledge.mobile}</div>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                              <div>Offer: {formatDisplayDate(pledge.offerDate)}</div>
                              <div>Due: {formatDisplayDate(pledge.dueDate)}</div>
                            </td>
                            <td className="py-3 px-4 text-right font-medium text-slate-900 whitespace-nowrap">
                              {formatCurrency(pledge.offerAmount)}
                            </td>
                            <td className="py-3 px-4 text-right font-medium text-emerald-700 whitespace-nowrap">
                              {formatCurrency(pledge.receivedAmount)}
                            </td>
                            <td className="py-3 px-4 text-right font-medium text-amber-700 whitespace-nowrap">
                              {formatCurrency(balance)}
                            </td>
                            <td className="py-3 px-4 text-xs font-semibold text-slate-800 whitespace-nowrap">
                              {pledge.status}
                            </td>
                            <td className="py-3 px-4 text-right no-print">
                              <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                {latestPayment && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setReceiptData({ pledge, payment: latestPayment })
                                    }
                                    title="View Receipt"
                                    className="inline-flex items-center gap-1 min-h-8 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                                  >
                                    <Receipt className="w-3.5 h-3.5" />
                                    Receipt
                                  </button>
                                )}

                                {payments.length > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => setReceiptEditTarget(pledge)}
                                    title="Modify Saved Receipt"
                                    className="inline-flex items-center gap-1 min-h-8 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-800 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition-colors"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    Edit Receipt
                                  </button>
                                )}

                                {balance > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => setInstallmentTarget(pledge)}
                                    className="inline-flex items-center gap-1 min-h-8 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                                  >
                                    <Banknote className="w-3.5 h-3.5" />
                                    Pay
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleOpenEditPledge(pledge)}
                                  title="Edit Pledge"
                                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(pledge)}
                                  title="Delete Pledge"
                                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <Dashboard pledges={pledges} onSelectTab={setActiveTab} />
        )}
      </main>

      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Back to top"
          className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 w-11 h-11 rounded-full bg-emerald-700 text-white shadow-lg ring-2 ring-white hover:bg-emerald-800 active:scale-95 transition-all flex items-center justify-center no-print"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {isAdmin && (
        <>
          <PledgeFormModal
            isOpen={pledgeModalOpen}
            onClose={() => {
              setPledgeModalOpen(false);
              setEditingPledge(null);
            }}
            onSubmit={handleSavePledge}
            initialData={editingPledge}
            saving={savingPledge}
          />

          <InstallmentModal
            isOpen={Boolean(installmentTarget)}
            onClose={() => setInstallmentTarget(null)}
            pledge={installmentTarget}
            onSubmit={handleRecordInstallment}
            saving={savingInstallment}
          />

          <InstallmentEditModal
            isOpen={Boolean(receiptEditTarget)}
            onClose={() => setReceiptEditTarget(null)}
            pledge={receiptEditTarget}
            onSave={handleSaveReceiptChanges}
            saving={savingReceiptEdit}
          />

          <DeleteConfirmModal
            isOpen={Boolean(deleteTarget)}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleConfirmDelete}
            title="Delete Donor Pledge"
            message={
              deleteTarget
                ? `Delete the pledge from ${deleteTarget.donorName} (${formatCurrency(
                    deleteTarget.offerAmount
                  )})? This cannot be undone.`
                : undefined
            }
            deleting={deletingPledge}
          />
        </>
      )}

      <ReceiptModal
        isOpen={Boolean(receiptData)}
        onClose={() => setReceiptData(null)}
        pledge={receiptData?.pledge}
        payment={receiptData?.payment}
      />
    </div>
  );
};

export default App;
