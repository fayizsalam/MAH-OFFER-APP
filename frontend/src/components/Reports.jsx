import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { Printer, Receipt, Search, RotateCcw, FileSpreadsheet } from 'lucide-react';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const parseFlexibleDate = (value) => {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const str = String(value).trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
  if (isoMatch) {
    const dt = new Date(
      Number(isoMatch[1]),
      Number(isoMatch[2]) - 1,
      Number(isoMatch[3])
    );
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const dmyMatch = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(str);
  if (dmyMatch) {
    const dt = new Date(
      Number(dmyMatch[3]),
      Number(dmyMatch[2]) - 1,
      Number(dmyMatch[1])
    );
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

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

  const dt = parseFlexibleDate(str);
  if (!dt) return str;

  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

const toStartOfDay = (dateStr) => {
  const dt = parseFlexibleDate(dateStr);
  if (!dt) return null;
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 0, 0, 0);
};

const toEndOfDay = (dateStr) => {
  const dt = parseFlexibleDate(dateStr);
  if (!dt) return null;
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 23, 59, 59, 999);
};

const isPledgeOverdue = (pledge, balance) => {
  const rawStatus = String(pledge?.status || '').trim().toLowerCase();
  if (rawStatus === 'paid' || rawStatus === 'completed') return false;
  if (rawStatus === 'overdue') return true;
  if (balance <= 0) return false;

  const dueDt = parseFlexibleDate(pledge?.dueDate);
  if (!dueDt) return false;

  const endOfDueDay = new Date(
    dueDt.getFullYear(),
    dueDt.getMonth(),
    dueDt.getDate(),
    23,
    59,
    59,
    999
  );
  return endOfDueDay.getTime() < Date.now();
};

const getEffectiveStatus = (pledge, balance) => {
  if (isPledgeOverdue(pledge, balance)) return 'overdue';
  return String(pledge?.status || 'pending').trim().toLowerCase();
};

const extractReceiptNumbers = (payments) => {
  if (!Array.isArray(payments) || payments.length === 0) return [];
  return payments.map((payment, idx) => {
    const raw =
      payment?.receiptNo ||
      payment?.receiptNumber ||
      payment?.receipt ||
      payment?.id ||
      `#${idx + 1}`;
    return String(raw).trim();
  });
};

const getCardStatusStyle = (status) => {
  const normalized = String(status || 'pending').trim().toLowerCase();

  if (normalized === 'paid' || normalized === 'completed') {
    return {
      card: 'bg-emerald-50/60 border-emerald-300',
      badge: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
      metaBox: 'bg-white/80',
    };
  }

  if (normalized === 'partial') {
    return {
      card: 'bg-amber-50/70 border-amber-300',
      badge: 'bg-amber-100 text-amber-800 border border-amber-200',
      metaBox: 'bg-white/80',
    };
  }

  return {
    card: 'bg-rose-50/60 border-rose-300',
    badge: 'bg-rose-100 text-rose-800 border border-rose-200',
    metaBox: 'bg-white/80',
  };
};

const getRowStatusStyle = (status) => {
  const normalized = String(status || 'pending').trim().toLowerCase();

  if (normalized === 'paid' || normalized === 'completed') {
    return {
      row: 'bg-emerald-50/50 hover:bg-emerald-50/90',
      badge: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    };
  }

  if (normalized === 'partial') {
    return {
      row: 'bg-amber-50/60 hover:bg-amber-50/95',
      badge: 'bg-amber-100 text-amber-800 border border-amber-200',
    };
  }

  return {
    row: 'bg-rose-50/50 hover:bg-rose-50/90',
    badge: 'bg-rose-100 text-rose-800 border border-rose-200',
  };
};

const Reports = ({ pledges = [] }) => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [nameQuery, setNameQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const hasActiveFilters =
    statusFilter !== 'all' ||
    nameQuery.trim() !== '' ||
    fromDate !== '' ||
    toDate !== '';

  const resetFilters = () => {
    setStatusFilter('all');
    setNameQuery('');
    setFromDate('');
    setToDate('');
  };

  const handleExportExcel = () => {
  const dataRows = rows.map((row, index) => ({
    '#': index + 1,
    Name: row.donorName || 'Unnamed Donor',
    Mobile: row.mobile || '-',
    'Offer Date': formatDisplayDate(row.offerDate),
    'Due Date': formatDisplayDate(row.dueDate),
    Offered: row.offered,
    Received: row.received,
    Balance: Number(row.balance.toFixed(2)),
    Receipts: row.receiptNumbers.join(', ') || '-',
    Status: row.effectiveStatus,
  }));

  const totalRow = {
    '#': '',
    Name: `Total Records: ${rows.length}`,
    Mobile: '',
    'Offer Date': '',
    'Due Date': 'Total Amount',
    Offered: totals.offered,
    Received: totals.received,
    Balance: Number(totals.balance.toFixed(2)),
    Receipts: '',
    Status: '',
  };

  const worksheet = XLSX.utils.json_to_sheet([...dataRows, totalRow]);

  // Optional: set clean column widths so dates, numbers, and names don't look cramped
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 24 },
    { wch: 16 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 16 },
    { wch: 24 },
    { wch: 12 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Statement');

  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `Extension_Fund_Statement_${dateStamp}.xlsx`);
};

  const rows = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    const startBound = toStartOfDay(fromDate);
    const endBound = toEndOfDay(toDate);

    return (Array.isArray(pledges) ? pledges : [])
      .map((pledge) => {
        const offered = Number(pledge.offerAmount || 0);
        const received = Number(pledge.receivedAmount || 0);
        const balance = Math.max(0, offered - received);
        const effectiveStatus = getEffectiveStatus(pledge, balance);
        const receiptNumbers = extractReceiptNumbers(pledge.payments);
        return {
          ...pledge,
          offered,
          received,
          balance,
          effectiveStatus,
          receiptNumbers,
          paymentsCount: receiptNumbers.length,
        };
      })
      .filter((row) => {
        if (statusFilter !== 'all') {
          const rawStatus = String(row.status || '').trim().toLowerCase();
          if (statusFilter === 'overdue') {
            if (row.effectiveStatus !== 'overdue') return false;
          } else if (
            row.effectiveStatus !== statusFilter &&
            rawStatus !== statusFilter
          ) {
            return false;
          }
        }

        if (q) {
          const donorMatch = String(row.donorName || '').toLowerCase().includes(q);
          const mobileMatch = String(row.mobile || '').toLowerCase().includes(q);
          if (!donorMatch && !mobileMatch) return false;
        }

        if (startBound || endBound) {
          const offerDt = parseFlexibleDate(row.offerDate);
          const dueDt = parseFlexibleDate(row.dueDate);
          const candidates = [offerDt, dueDt].filter(Boolean);

          if (candidates.length === 0) return false;

          const inRange = candidates.some((dt) => {
            if (startBound && dt < startBound) return false;
            if (endBound && dt > endBound) return false;
            return true;
          });

          if (!inRange) return false;
        }

        return true;
      });
  }, [pledges, statusFilter, nameQuery, fromDate, toDate]);

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, r) => ({
        offered: acc.offered + r.offered,
        received: acc.received + r.received,
        balance: acc.balance + r.balance,
      }),
      { offered: 0, received: 0, balance: 0 }
    );
  }, [rows]);

  const formatCurrencyDecimals = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

  return (
    <div className="space-y-4 sm:space-y-6 print:space-y-0">
      {/* Header & Filter Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4 no-print print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Extension Fund Statement
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Filter statement entries by name, offer/due date range, or status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <button type="button" onClick={handleExportExcel}  disabled={rows.length === 0}
              className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs 
              font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 
              disabled:opacity-50 disabled:pointer-events-none transition-colors">
              <FileSpreadsheet className="w-3.5 h-3.5" />  Export Excel
            </button>
          </div>
        </div>

        {/* Name & Date Range Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="sm:col-span-2 lg:col-span-2">
            <label
              htmlFor="report-name-filter"
              className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1"
            >
              Name
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="report-name-filter"
                type="text"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder="Search by name or mobile..."
                className="w-full min-h-10 pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="report-from-date"
              className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1"
            >
              From Date
            </label>
            <input
              id="report-from-date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full min-h-10 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="report-to-date"
              className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1"
            >
              To Date
            </label>
            <input
              id="report-to-date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full min-h-10 px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {['all', 'pending', 'partial', 'overdue', 'paid'].map((filterKey) => {
            const active = statusFilter === filterKey;
            return (
              <button
                key={filterKey}
                type="button"
                onClick={() => setStatusFilter(filterKey)}
                className={`min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {filterKey}
              </button>
            );
          })}
        </div>
      </div>

      {/* Statement Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 print:hidden">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Total Pledged
          </p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-slate-900 break-words">
            {formatCurrency(totals.offered)}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Total Received
          </p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-emerald-700 break-words">
            {formatCurrency(totals.received)}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Total Balance
          </p>
          <p className="mt-1 text-lg sm:text-xl font-bold text-amber-700 break-words">
            {formatCurrency(totals.balance)}
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No statement rows match the selected filters.
        </div>
      ) : (
        <>
          {/* Mobile Statement Cards (< 768px) */}
          <div className="space-y-3 md:hidden print:hidden">
            {rows.map((row, index) => {
              const statusStyle = getCardStatusStyle(row.effectiveStatus);

              return (
                <article
                  key={row._id || index}
                  className={`rounded-xl border p-4 shadow-sm space-y-3 transition-colors ${statusStyle.card}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-slate-500">
                        #{index + 1}
                      </p>
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {row.donorName || 'Unnamed Donor'}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {row.mobile || 'No mobile'}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${statusStyle.badge}`}
                    >
                      {row.effectiveStatus}
                    </span>
                  </div>

                  <div
                    className={`grid grid-cols-2 gap-2 text-xs text-slate-600 rounded-lg p-2.5 border border-black/5 ${statusStyle.metaBox}`}
                  >
                    <div>
                      <span className="text-slate-400 block">Offer Date</span>
                      <span className="font-medium text-slate-800">
                        {formatDisplayDate(row.offerDate)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Due Date</span>
                      <span className="font-medium text-slate-800">
                        {formatDisplayDate(row.dueDate)}
                      </span>
                    </div>
                  </div>

                  <dl className="grid grid-cols-3 gap-2 border-t border-black/10 pt-2.5 text-xs">
                    <div>
                      <dt className="text-slate-600">Pledged</dt>
                      <dd className="mt-0.5 font-bold text-slate-900 break-words">
                        {formatCurrency(row.offered)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-600">Received</dt>
                      <dd className="mt-0.5 font-bold text-emerald-700 break-words">
                        {formatCurrency(row.received)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-600">Balance</dt>
                      <dd className="mt-0.5 font-bold text-amber-800 break-words">
                        {formatCurrency(row.balance)}
                      </dd>
                    </div>
                  </dl>

                  <div className="border-t border-black/10 pt-2.5 space-y-1.5">
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                      <Receipt className="w-3.5 h-3.5 text-slate-500" />
                      <span>
                        Receipts ({row.paymentsCount} installment
                        {row.paymentsCount === 1 ? '' : 's'})
                      </span>
                    </div>
                    {row.receiptNumbers.length === 0 ? (
                      <p className="text-xs text-slate-400">No receipts</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {row.receiptNumbers.map((rcpt, rIdx) => (
                          <span
                            key={`${rcpt}-${rIdx}`}
                            className="inline-block rounded-md bg-white/90 border border-slate-300/80 px-2 py-0.5 text-[11px] font-mono font-medium text-slate-800"
                          >
                            {rcpt}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          

          {/* Desktop & Print Statement Table (>= 768px) */}
          <div className="hidden md:block print:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Offer / Due</th>
                    <th className="py-3 px-4 text-right">Offered</th>
                    <th className="py-3 px-4 text-right">Received</th>
                    <th className="py-3 px-4 text-right">Balance</th>
                    <th className="py-3 px-4 print:hidden">Receipts</th>
                    <th className="py-3 px-4 print:hidden">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 text-sm">
                  {rows.map((row, index) => {
                    const rowStyle = getRowStatusStyle(row.effectiveStatus);

                    return (
                      <tr
                        key={row._id || index}
                        className={`transition-colors print:break-inside-avoid ${rowStyle.row}`}
                      >
                        <td className="py-3 px-4 text-xs font-medium text-slate-500 whitespace-nowrap">
                          {index + 1}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">
                            {row.donorName || 'Unnamed Donor'}
                          </div>
                          <div className="text-xs text-slate-600">{row.mobile || '-'}</div>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                          <div>Offer: {formatDisplayDate(row.offerDate)}</div>
                          <div>Due: {formatDisplayDate(row.dueDate)}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                          {formatCurrency(row.offered)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-emerald-700 whitespace-nowrap tabular-nums">
                          {formatCurrency(row.received)}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-amber-800 whitespace-nowrap tabular-nums">
                          {formatCurrencyDecimals(row.balance)}
                        </td>
                        <td className="py-3 px-4 min-w-[140px] print:hidden">
                          {row.receiptNumbers.length === 0 ? (
                            <span className="text-xs text-slate-400">-</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {row.receiptNumbers.map((rcpt, rIdx) => (
                                <span
                                  key={`${rcpt}-${rIdx}`}
                                  className="inline-block rounded-md bg-white/90 border border-slate-300/80 px-2 py-0.5 text-xs font-mono font-medium text-slate-800 whitespace-nowrap"
                                >
                                  {rcpt}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap print:hidden">
                          <span
                            className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${rowStyle.badge}`}
                          >
                            {row.effectiveStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {/* Final summary row inside tbody: appears once at the end of the table (last page) */}
                  <tr className="bg-slate-100 border-t-2 border-slate-400 text-sm font-bold text-slate-900 print:break-inside-avoid">
                    <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                      —
                    </td>
                    <td className="py-3 px-2.5 sm:px-5 print:px-2 text-xs uppercase tracking-wider text-slate-800 print:whitespace-normal">
                      Total Records: {rows.length}
                    </td>
                    <td className="py-3 px-4 text-xs uppercase tracking-wider text-slate-700 whitespace-nowrap">
                      Total Amount
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                      {formatCurrency(totals.offered)}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-800 whitespace-nowrap tabular-nums">
                      {formatCurrency(totals.received)}
                    </td>
                    <td className="py-3 px-4 text-right text-amber-900 whitespace-nowrap tabular-nums">
                      {formatCurrencyDecimals(totals.balance)}
                    </td>
                    <td className="py-3 px-4" />
                    <td className="py-3 px-4" />
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;