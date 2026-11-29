import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  RotateCcw,
  Banknote,
  Receipt,
  Printer,
  AlertTriangle,
} from 'lucide-react';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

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
  { value: '3_months', label: '3 Months Plan (3 Installments)', months: 3, days: 0 },
  { value: '6_months', label: '6 Months Plan (6 Installments)', months: 6, days: 0 },
  { value: '10_months', label: '10 Months Plan (10 Installments)', months: 10, days: 0 },
  { value: '12_months', label: '12 Months Plan (12 Installments)', months: 12, days: 0 },
  {
    value: 'quarterly_1yr',
    label: 'Quarterly Plan (4 Installments / 1 Year)',
    months: 12,
    days: 0,
  },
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
                Donor Name
              </label>
              <input
                type="text"
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Enter donor full name"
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

export const ReceiptModal = ({ isOpen, onClose, pledge, payment }) => {
  if (!isOpen || !pledge || !payment) return null;

  const receiptNo =
    payment.receiptNo || payment.receiptNumber || payment.receipt || 'RCPT-000';
  const paymentDate = formatDisplayDate(payment.date || payment.paymentDate);
  const mode = payment.paymentMode || payment.method || 'Cash';
  const balance = Math.max(
    0,
    Number(pledge.offerAmount || 0) - Number(pledge.receivedAmount || 0)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 p-4"
    >
      <div className="flex min-h-full items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 no-print">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-700" />
              <h2
                id="receipt-modal-title"
                className="text-sm font-bold text-slate-900"
              >
                Donation Receipt
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
            <div className="text-center border-b border-slate-200 pb-3">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Masjid Al Hikma — Extension Fund
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Official Installment Payment Receipt
              </p>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Receipt No.</span>
              <span className="font-mono font-bold text-slate-900">{receiptNo}</span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Date</span>
              <span className="font-medium text-slate-800">{paymentDate}</span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Donor Name</span>
              <span className="font-semibold text-slate-900">{pledge.donorName}</span>
            </div>

            {pledge.mobile && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Mobile</span>
                <span className="text-slate-800">{pledge.mobile}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Payment Mode</span>
              <span className="font-medium text-slate-800">{mode}</span>
            </div>

            <div className="rounded-lg bg-emerald-700 text-white px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-100">Amount Paid</span>
              <span className="text-lg font-bold">
                {formatCurrency(payment.amount)}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs border-t border-slate-200 pt-2.5 text-slate-600">
              <span>Total Pledged: {formatCurrency(pledge.offerAmount)}</span>
              <span>Balance: {formatCurrency(balance)}</span>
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
              onClick={() => window.print()}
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