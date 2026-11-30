import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  RotateCcw,
  Banknote,
  Receipt,
  Printer,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatNumberIN = (amount) =>
  new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const MALAYALAM_ONES = [
  '',
  'ഒന്ന്',
  'രണ്ട്',
  'മൂന്ന്',
  'നാല്',
  'അഞ്ച്',
  'ആറ്',
  'ഏഴ്',
  'എട്ട്',
  'ഒമ്പത്',
  'പത്ത്',
  'പതിനൊന്ന്',
  'പന്ത്രണ്ട്',
  'പതിമൂന്ന്',
  'പതിനാല്',
  'പതിനഞ്ച്',
  'പതിനാറ്',
  'പതിനേഴ്',
  'പതിനെട്ട്',
  'പത്തൊമ്പത്',
];

const MALAYALAM_TENS = [
  '',
  '',
  'ഇരുപത്',
  'മുപ്പത്',
  'നാൽപത്',
  'അമ്പത്',
  'അറുപത്',
  'എഴുപത്',
  'എൺപത്',
  'തൊണ്ണൂറ്',
];

const twoDigitMalayalam = (n) => {
  if (n === 0) return '';
  if (n < 20) return MALAYALAM_ONES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return ones ? `${MALAYALAM_TENS[tens]} ${MALAYALAM_ONES[ones]}` : MALAYALAM_TENS[tens];
};

const threeDigitMalayalam = (n) => {
  if (n === 0) return '';
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const hundredWord =
    hundreds === 0
      ? ''
      : hundreds === 1
      ? 'നൂറ്'
      : hundreds === 2
      ? 'ഇരുന്നൂറ്'
      : hundreds === 3
      ? 'മുന്നൂറ്'
      : hundreds === 4
      ? 'നാനൂറ്'
      : hundreds === 5
      ? 'അഞ്ഞൂറ്'
      : hundreds === 6
      ? 'അറുന്നൂറ്'
      : hundreds === 7
      ? 'എഴുനൂറ്'
      : hundreds === 8
      ? 'എണ്ണൂറ്'
      : 'ഒമ്പതിനൂറ്';
  return [hundredWord, twoDigitMalayalam(rest)].filter(Boolean).join(' ');
};

const numberToMalayalamWords = (rawAmount) => {
  const num = Math.round(Number(rawAmount || 0));
  if (!Number.isFinite(num) || num <= 0) return '';

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const belowThousand = num % 1000;

  const parts = [];
  if (crore > 0) {
    parts.push(crore === 1 ? 'ഒരു കോടി' : `${twoDigitMalayalam(crore)} കോടി`);
  }
  if (lakh > 0) {
    parts.push(lakh === 1 ? 'ഒരു ലക്ഷം' : `${twoDigitMalayalam(lakh)} ലക്ഷം`);
  }
  if (thousand > 0) {
    parts.push(thousand === 1 ? 'ആയിരം' : `${twoDigitMalayalam(thousand)} ആയിരം`);
  }
  if (belowThousand > 0) {
    parts.push(threeDigitMalayalam(belowThousand));
  }

  return `${parts.join(' ')} രൂപ മാത്രം`;
};

const toInputDateISO = (value) => {
  if (!value) return '';
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const str = String(value).trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  const dmyMatch = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(str);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
  }

  const dt = new Date(str);
  if (Number.isNaN(dt.getTime())) return '';
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (value) => {
  if (!value) return '-';
  const str = String(value).trim();
  const dmyMatch = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(str);
  if (dmyMatch) {
    return `${dmyMatch[1]}-${dmyMatch[2]}-${dmyMatch[3]}`;
  }
  const iso = toInputDateISO(str);
  if (!iso) return str;
  const [yyyy, mm, dd] = iso.split('-');
  return `${dd}-${mm}-${yyyy}`;
};

const INSTALLMENT_PLANS = [
  { value: 'one_time', label: 'One-Time Payment', months: 0, days: 30 },
  { value: '1_months', label: '3 Months Plan (1 Installments)', months: 1, days: 0 },
  { value: '2_months', label: '2 Months Plan (2 Installments)', months: 2, days: 0 },
  { value: '3_months', label: '3 Months Plan (3 Installments)', months: 3, days: 0 },
  { value: '4_months', label: '4 Months Plan (4 Installments)', months: 4, days: 0 },
  { value: '5_months', label: '5 Months Plan (5 Installments)', months: 5, days: 0 },
  { value: '6_months', label: '6 Months Plan (6 Installments)', months: 6, days: 0 },
];

const getTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const calculateDueDate = (offerDateStr, planValue) => {
  const normalizedOffer = toInputDateISO(offerDateStr);
  if (!normalizedOffer) return '';
  const parts = normalizedOffer.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';

  const [year, month, day] = parts;
  const plan =
    INSTALLMENT_PLANS.find((p) => p.value === planValue) || INSTALLMENT_PLANS[0];

  if (plan.months > 0) {
    const targetMonthIndex = month - 1 + plan.months;
    const targetYear = year + Math.floor(targetMonthIndex / 12);
    const targetMonth = ((targetMonthIndex % 12) + 12) % 12;
    const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
    const clampedDay = Math.min(day, lastDayOfTargetMonth);

    return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(
      clampedDay
    ).padStart(2, '0')}`;
  }

  const baseDate = new Date(year, month - 1, day);
  baseDate.setDate(baseDate.getDate() + (plan.days || 0));
  return `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(baseDate.getDate()).padStart(2, '0')}`;
};

export const PledgeFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  saving = false,
}) => {
  const [donorName, setDonorName] = useState('');
  const [mobile, setMobile] = useState('');
  const [offerAmount, setOfferAmount] = useState('');
  const [offerDate, setOfferDate] = useState(getTodayISO);
  const [installmentPlan, setInstallmentPlan] = useState('6_months');
  const [dueDate, setDueDate] = useState(() =>
    calculateDueDate(getTodayISO(), '6_months')
  );
  const [isDueDateManual, setIsDueDateManual] = useState(false);
  const [status, setStatus] = useState('Pending');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');

    if (initialData) {
      const initOfferDate = toInputDateISO(initialData.offerDate) || getTodayISO();
      const initPlan = initialData.installmentPlan || '6_months';
      const initDueDate =
        toInputDateISO(initialData.dueDate) ||
        calculateDueDate(initOfferDate, initPlan);
      setDonorName(initialData.donorName || '');
      setMobile(initialData.mobile || '');
      setOfferAmount(initialData.offerAmount ?? '');
      setOfferDate(initOfferDate);
      setInstallmentPlan(initPlan);
      setDueDate(initDueDate);
      setIsDueDateManual(Boolean(initialData.dueDate));
      setStatus(initialData.status || 'Pending');
      setNotes(initialData.notes || '');
    } else {
      const today = getTodayISO();
      const defaultPlan = '6_months';
      setDonorName('');
      setMobile('');
      setOfferAmount('');
      setOfferDate(today);
      setInstallmentPlan(defaultPlan);
      setDueDate(calculateDueDate(today, defaultPlan));
      setIsDueDateManual(false);
      setStatus('Pending');
      setNotes('');
    }
  }, [isOpen, initialData]);

  const handleOfferDateChange = (nextOfferDate) => {
    setOfferDate(nextOfferDate);
    if (!isDueDateManual) {
      setDueDate(calculateDueDate(nextOfferDate, installmentPlan));
    }
  };

  const handlePlanChange = (nextPlan) => {
    setInstallmentPlan(nextPlan);
    if (!isDueDateManual) {
      setDueDate(calculateDueDate(offerDate, nextPlan));
    }
  };

  const handleDueDateChange = (nextDueDate) => {
    setDueDate(nextDueDate);
    setIsDueDateManual(true);
  };

  const handleResetAutoDueDate = () => {
    setIsDueDateManual(false);
    setDueDate(calculateDueDate(offerDate, installmentPlan));
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!donorName.trim()) {
      setError('Donor name is required.');
      return;
    }
    if (Number(offerAmount) <= 0) {
      setError('Offer amount must be greater than 0.');
      return;
    }
    if (!offerDate || !dueDate) {
      setError('Offer date and overdue date are required.');
      return;
    }

    try {
      await onSubmit({
        donorName: donorName.trim(),
        mobile: mobile.trim(),
        offerAmount: Number(offerAmount),
        offerDate,
        installmentPlan,
        dueDate,
        status,
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message || err.message || 'Failed to save pledge.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pledge-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 p-4"
    >
      <div className="flex min-h-full items-center justify-center">
        <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2
              id="pledge-modal-title"
              className="text-base sm:text-lg font-bold text-slate-900"
            >
              {initialData ? 'Edit Donor Pledge' : 'Add New Pledger'}
            </h2>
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Name
              </label>
              <input
                type="text"
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Enter full name"
                className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pledged Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="pledge-offer-date"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Offer Date ({formatDisplayDate(offerDate)})
                </label>
                <input
                  id="pledge-offer-date"
                  type="date"
                  required
                  value={offerDate}
                  onChange={(e) => handleOfferDateChange(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="pledge-installment-plan"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Installment Plan
                </label>
                <select
                  id="pledge-installment-plan"
                  value={installmentPlan}
                  onChange={(e) => handlePlanChange(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  {INSTALLMENT_PLANS.map((plan) => (
                    <option key={plan.value} value={plan.value}>
                      {plan.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="pledge-due-date"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700"
                  >
                    <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                    Overdue Date ({formatDisplayDate(dueDate)})
                  </label>
                  {isDueDateManual ? (
                    <button
                      type="button"
                      onClick={handleResetAutoDueDate}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Auto
                    </button>
                  ) : (
                    <span className="text-[11px] font-medium text-emerald-700">
                      Auto
                    </span>
                  )}
                </div>
                <input
                  id="pledge-due-date"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => handleDueDateChange(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any remarks about installment schedule..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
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
                className="min-h-10 px-5 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : initialData
                  ? 'Update Pledge'
                  : 'Save Pledge'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export const InstallmentModal = ({
  isOpen,
  onClose,
  pledge,
  onSubmit,
  saving = false,
}) => {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [receiptNo, setReceiptNo] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const balance = pledge
    ? Math.max(0, Number(pledge.offerAmount || 0) - Number(pledge.receivedAmount || 0))
    : 0;

  useEffect(() => {
    if (!isOpen || !pledge) return;
    const currentBalance = Math.max(
      0,
      Number(pledge.offerAmount || 0) - Number(pledge.receivedAmount || 0)
    );
    setAmount(currentBalance > 0 ? String(currentBalance) : '');
    setDate(getTodayISO());
    setPaymentMode('Cash');
    setReceiptNo(`RCPT-${Date.now().toString().slice(-6)}`);
    setNotes('');
    setError('');
  }, [isOpen, pledge]);

  if (!isOpen || !pledge) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const numAmount = Number(amount);

    if (!numAmount || numAmount <= 0) {
      setError('Installment amount must be greater than 0.');
      return;
    }
    if (numAmount > balance) {
      setError(`Amount cannot exceed pending balance (${formatCurrency(balance)}).`);
      return;
    }
    if (!receiptNo.trim()) {
      setError('Receipt number is required.');
      return;
    }

    try {
      await onSubmit(pledge._id, {
        amount: numAmount,
        date,
        paymentDate: date,
        paymentMode,
        method: paymentMode,
        receiptNo: receiptNo.trim(),
        notes: notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message || err.message || 'Failed to record installment.'
      );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="installment-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 p-4"
    >
      <div className="flex min-h-full items-center justify-center">
        <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Banknote className="w-5 h-5 text-emerald-700" />
              <div>
                <h2
                  id="installment-modal-title"
                  className="text-base font-bold text-slate-900"
                >
                  Record Installment
                </h2>
                <p className="text-xs text-slate-500">{pledge.donorName}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
            <div>
              <span className="text-slate-500 block">Pledged</span>
              <span className="font-bold text-slate-900">
                {formatCurrency(pledge.offerAmount)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Received</span>
              <span className="font-bold text-emerald-700">
                {formatCurrency(pledge.receivedAmount)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Balance</span>
              <span className="font-bold text-amber-700">
                {formatCurrency(balance)}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {error && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  min="1"
                  max={balance}
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Date ({formatDisplayDate(date)})
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Receipt Number
                </label>
                <input
                  type="text"
                  required
                  value={receiptNo}
                  onChange={(e) => setReceiptNo(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Mode
                </label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Reference or remarks..."
                className="w-full min-h-10 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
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
                className="min-h-10 px-5 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50"
              >
                {saving ? 'Recording...' : 'Save Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export const ReceiptModal = ({
  isOpen,
  onClose,
  pledge,
  payment,
  receiptTemplateUrl = '',
}) => {
  const [showTemplateInPrint, setShowTemplateInPrint] = useState(true);
  const [showCalibrator, setShowCalibrator] = useState(false);
  const [offsets, setOffsets] = useState({
    numberTop: 34.2,
    numberLeft: 17.5,
    dateTop: 34.2,
    dateLeft: 64.5,
    nameTop: 43.2,
    nameLeft: 16.5,
    placeTop: 55.2,
    placeLeft: 17.5,
    wordsTop: 68.5,
    wordsLeft: 7.5,
    amountTop: 81.5,
    amountLeft: 21.0,
  });

  if (!isOpen || !pledge || !payment) return null;

  const receiptNo =
    payment.receiptNo || payment.receiptNumber || payment.receipt || 'RCPT-000';
  const paymentDate = formatDisplayDate(payment.date || payment.paymentDate);
  const placeText =
    payment.place ||
    pledge.place ||
    pledge.address ||
    pledge.mobile ||
    'പിരായിരി';
  const amountInWords =
    payment.amountInWords || numberToMalayalamWords(payment.amount);
  const formattedAmount = formatNumberIN(payment.amount);
  const mode = payment.paymentMode || payment.method || 'Cash';
  const balance = Math.max(
    0,
    Number(pledge.offerAmount || 0) - Number(pledge.receivedAmount || 0)
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 p-3 sm:p-4 print:static print:bg-white print:p-0"
    >
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-receipt-area,
          #printable-receipt-area * {
            visibility: visible;
          }
          #printable-receipt-area {
            position: fixed;
            inset: 0;
            width: 100%;
            max-width: 100%;
            margin: 0;
            padding: 0;
            box-shadow: none;
            border: none;
          }
          .no-print {
            display: none !important;
          }
          .hide-on-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="flex min-h-full items-center justify-center print:block">
        <div
          id="printable-receipt-area"
          className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xl print:rounded-none"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 no-print">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-700" />
              <h2
                id="receipt-modal-title"
                className="text-sm font-bold text-slate-900"
              >
                മസ്ജിദ് അൽ ഹിക്മ — Receipt Print
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowCalibrator((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Align
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs no-print">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showTemplateInPrint}
                onChange={(e) => setShowTemplateInPrint(e.target.checked)}
                className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
              />
              <span>
                {receiptTemplateUrl
                  ? 'Include receipt artwork in print (uncheck if printing onto pre-printed slips)'
                  : 'Show visual receipt layout in print'}
              </span>
            </label>
            <span className="text-[11px] text-slate-500">
              Mode: {mode} • Balance: {formatCurrency(balance)}
            </span>
          </div>

          {showCalibrator && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-[11px] no-print">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 block">
                  നമ്പർ Top ({offsets.numberTop}%)
                </span>
                <input
                  type="range"
                  min="25"
                  max="45"
                  step="0.5"
                  value={offsets.numberTop}
                  onChange={(e) =>
                    setOffsets((s) => ({ ...s, numberTop: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 block">
                  പേര് Top ({offsets.nameTop}%)
                </span>
                <input
                  type="range"
                  min="35"
                  max="55"
                  step="0.5"
                  value={offsets.nameTop}
                  onChange={(e) =>
                    setOffsets((s) => ({ ...s, nameTop: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 block">
                  തുക വാക്കിൽ Top ({offsets.wordsTop}%)
                </span>
                <input
                  type="range"
                  min="58"
                  max="78"
                  step="0.5"
                  value={offsets.wordsTop}
                  onChange={(e) =>
                    setOffsets((s) => ({ ...s, wordsTop: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 block">
                  ₹ Box Left ({offsets.amountLeft}%)
                </span>
                <input
                  type="range"
                  min="15"
                  max="35"
                  step="0.5"
                  value={offsets.amountLeft}
                  onChange={(e) =>
                    setOffsets((s) => ({ ...s, amountLeft: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </label>
            </div>
          )}

          {/* Receipt Canvas (matches attached Masjid Al Hikma Pirayiri Chugam layout) */}
          <div className="relative mt-4 aspect-[1.36/1] w-full overflow-hidden rounded-xl border border-slate-200 bg-white select-none">
            {receiptTemplateUrl ? (
              <img
                src={receiptTemplateUrl}
                alt="Masjid Al Hikma Receipt Template"
                className={`h-full w-full object-fill ${
                  showTemplateInPrint ? '' : 'hide-on-print'
                }`}
              />
            ) : (
              <div
                className={`absolute inset-0 flex flex-col justify-between bg-white ${
                  showTemplateInPrint ? '' : 'hide-on-print'
                }`}
              >
                {/* Top Plum Header */}
                <div className="bg-[#560747] text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-base sm:text-xl font-extrabold leading-tight">
                      മസ്ജിദ് അൽ ഹിക്മ
                    </div>
                    <div className="text-sm sm:text-lg font-bold text-amber-200 leading-tight">
                      പിരായിരി, ചുങ്കം
                    </div>
                  </div>
                  <div className="text-[10px] sm:text-xs font-medium text-right leading-snug max-w-[46%]">
                    പള്ളി വിപുലീകരണവും, മദ്രസ കെട്ടിടവും നിർമ്മിക്കുവാനുള്ള സ്ഥലമെടുപ്പ് ഫണ്ട് ശേഖരണം
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs sm:text-base font-black tracking-wide">
                      WISDOM
                    </div>
                    <div className="text-[8px] sm:text-[9px] tracking-wider uppercase text-white/85">
                      ISLAMIC ORGANIZATION
                    </div>
                  </div>
                </div>

                {/* Body Lines */}
                <div className="flex-1 px-4 sm:px-7 py-4 sm:py-6 flex flex-col justify-between text-[#1b0918]">
                  <div className="flex items-center justify-between text-xs sm:text-base font-bold">
                    <div>നമ്പർ:</div>
                    <div className="w-[42%]">തീയതി:</div>
                  </div>

                  <div className="flex items-baseline gap-2 text-xs sm:text-base font-bold">
                    <span className="shrink-0">പേര്:</span>
                    <span className="flex-1 border-b border-dotted border-slate-600" />
                  </div>

                  <div className="flex items-baseline gap-2 text-xs sm:text-base font-bold">
                    <span className="shrink-0">സ്ഥലം</span>
                    <span className="flex-1 border-b border-dotted border-slate-600" />
                    <span className="shrink-0">പകൽ നിന്നും</span>
                  </div>

                  <div className="flex items-baseline gap-2 text-xs sm:text-base font-bold">
                    <span className="flex-1 border-b border-dotted border-slate-600" />
                    <span className="shrink-0">കൈപറ്റിയിരിക്കുന്നു</span>
                  </div>

                  <div className="flex items-end justify-between gap-4 pt-1">
                    <div className="flex items-stretch rounded-full border-2 border-[#3a0330] overflow-hidden w-36 sm:w-52 h-9 sm:h-11">
                      <div className="bg-[#3a0330] text-white font-bold text-base sm:text-xl px-3 sm:px-4 flex items-center justify-center">
                        ₹
                      </div>
                      <div className="flex-1 bg-white" />
                    </div>

                    <div className="text-right">
                      <div className="border-t-2 border-[#3a0330] pt-1 text-[11px] sm:text-sm font-bold text-[#1b0918]">
                        കൺവീനർ / ട്രഷറർ
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Dynamic Printed Fields */}
            <div
              style={{ top: `${offsets.numberTop}%`, left: `${offsets.numberLeft}%` }}
              className="absolute font-mono text-xs sm:text-sm font-bold text-slate-950"
            >
              {receiptNo}
            </div>

            <div
              style={{ top: `${offsets.dateTop}%`, left: `${offsets.dateLeft}%` }}
              className="absolute text-xs sm:text-sm font-bold text-slate-950"
            >
              {paymentDate}
            </div>

            <div
              style={{ top: `${offsets.nameTop}%`, left: `${offsets.nameLeft}%` }}
              className="absolute max-w-[76%] truncate text-xs sm:text-base font-bold text-slate-950"
            >
              {pledge.donorName}
            </div>

            <div
              style={{ top: `${offsets.placeTop}%`, left: `${offsets.placeLeft}%` }}
              className="absolute max-w-[54%] truncate text-xs sm:text-sm font-semibold text-slate-950"
            >
              {placeText}
            </div>

            <div
              style={{ top: `${offsets.wordsTop}%`, left: `${offsets.wordsLeft}%` }}
              className="absolute max-w-[66%] truncate text-xs sm:text-sm font-bold text-slate-950"
            >
              {amountInWords}
            </div>

            <div
              style={{ top: `${offsets.amountTop}%`, left: `${offsets.amountLeft}%` }}
              className="absolute text-sm sm:text-lg font-extrabold tracking-wide text-slate-950"
            >
              {formattedAmount} /-
            </div>
          </div>

          <div className="mt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 no-print">
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-10 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Delete',
  message = 'Are you sure you want to delete this record? This action cannot be undone.',
  deleting = false,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 p-4"
    >
      <div className="flex min-h-full items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                id="delete-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {title}
              </h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{message}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="min-h-10 px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="min-h-10 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};