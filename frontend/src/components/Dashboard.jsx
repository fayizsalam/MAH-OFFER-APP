import React, { useMemo } from 'react';
import {
  HandCoins,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Users,
  TrendingUp,
} from 'lucide-react';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (value) => {
  if (!value) return '—';

  if (typeof value === 'string') {
    const trimmed = value.trim();
    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return `${day}-${month}-${year}`;
    }

    const dmyMatch = trimmed.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
    if (dmyMatch) {
      const [, day, month, year] = dmyMatch;
      return `${day}-${month}-${year}`;
    }
  }

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = String(parsed.getFullYear());
  return `${day}-${month}-${year}`;
};

const Dashboard = ({ pledges = [], onSelectTab }) => {
  const stats = useMemo(() => {
    const totalPledged = pledges.reduce((sum, p) => sum + Number(p.offerAmount || 0), 0);
    const totalReceived = pledges.reduce((sum, p) => sum + Number(p.receivedAmount || 0), 0);
    const totalBalance = pledges.reduce(
      (sum, p) => sum + Math.max(0, Number(p.offerAmount || 0) - Number(p.receivedAmount || 0)),
      0
    );
    const overdueCount = pledges.filter((p) => p.status === 'Overdue').length;
    const paidCount = pledges.filter((p) => p.status === 'Paid').length;
    const completionRate =
      totalPledged > 0 ? Math.round((totalReceived / totalPledged) * 100) : 0;

    return {
      totalPledged,
      totalReceived,
      totalBalance,
      overdueCount,
      paidCount,
      completionRate,
    };
  }, [pledges]);

  const recentPledges = useMemo(() => pledges.slice(0, 6), [pledges]);

  const statusBadge = (status) => {
    switch (status) {
      case 'Paid':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Partial':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Overdue':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Pledged Offers
            </span>
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <HandCoins className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {formatCurrency(stats.totalPledged)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {pledges.length} donor {pledges.length === 1 ? 'record' : 'records'}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Received Amount
            </span>
            <span className="p-2 rounded-lg bg-teal-50 text-teal-700">
              <CheckCircle2 className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-emerald-700">
            {formatCurrency(stats.totalReceived)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.completionRate}% of total pledged target collected
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Outstanding Balance
            </span>
            <span className="p-2 rounded-lg bg-amber-50 text-amber-700">
              <Clock className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-amber-700">
            {formatCurrency(stats.totalBalance)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.paidCount} pledges completed in full
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overdue Accounts
            </span>
            <span className="p-2 rounded-lg bg-rose-50 text-rose-700">
              <AlertTriangle className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-rose-700">{stats.overdueCount}</p>
          <p className="mt-1 text-xs text-slate-500">
            Past due date with pending balance
          </p>
        </div>
      </div>

      {/* Collection Progress Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-semibold text-slate-800">
              Masjid Extension Fund Collection Progress
            </h3>
          </div>
          <span className="text-sm font-bold text-emerald-700">{stats.completionRate}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, stats.completionRate)}%` }}
          />
        </div>
      </div>

      {/* Recent Pledges Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-600" />
            <h3 className="text-sm font-semibold text-slate-800">Recent Offers</h3>
          </div>
        </div>

        {recentPledges.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No donor pledges recorded yet. Switch to <strong>Updations</strong> to add the first offer.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Offer Date</th>
                  <th className="py-3 px-4 text-right">Offered</th>
                  <th className="py-3 px-4 text-right">Received</th>
                  <th className="py-3 px-4 text-right">Balance</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentPledges.map((pledge) => {
                  const balance = Math.max(
                    0,
                    Number(pledge.offerAmount || 0) - Number(pledge.receivedAmount || 0)
                  );
                  return (
                    <tr key={pledge._id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{pledge.donorName}</div>
                        <div className="text-xs text-slate-500">{pledge.mobile}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{formatDate(pledge.offerDate)}</td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900">
                        {formatCurrency(pledge.offerAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-emerald-700">
                        {formatCurrency(pledge.receivedAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-amber-700">
                        {formatCurrency(balance)}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{formatDate(pledge.dueDate)}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusBadge(
                            pledge.status
                          )}`}
                        >
                          {pledge.status}
                        </span>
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
  );
};

export default Dashboard;