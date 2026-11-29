import React, { useState } from 'react';
import { Plus, Search, IndianRupee, Pencil, Trash2, Receipt, MessageCircle } from 'lucide-react';
import { formatINR, buildWhatsAppReminderUrl } from '../services/api';

export default function Updations({
  user,
  pledges,
  onOpenNewModal,
  onOpenEditModal,
  onOpenPayModal,
  onOpenReceiptModal,
  onDeletePledge,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const isAdmin = user?.role === 'admin';

  const filtered = pledges.filter((p) => {
    const matchesSearch =
      p.donorName.toLowerCase().includes(search.toLowerCase()) ||
      p.mobile.includes(search);
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const badgeStyle = (status) => {
    switch (status) {
      case 'Paid':
        return 'bg-emerald-100 text-emerald-800';
      case 'Partial':
        return 'bg-blue-100 text-blue-800';
      case 'Overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-amber-100 text-amber-800';
    }
  };

  return (
    <div className="space-y-4">
      {!isAdmin && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs px-4 py-2.5 rounded-xl">
          You are signed in as a <strong>Viewer</strong>. Viewing records, receipts, and WhatsApp reminders are enabled; adding, editing, or recording payments requires <strong>Admin</strong> access.
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search donor name or mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-stone-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        {isAdmin && (
          <button
            onClick={onOpenNewModal}
            className="inline-flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> New Offer / Pledge
          </button>
        )}
      </div>

      {/* Transactions Ledger Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-100 text-stone-600 text-xs uppercase tracking-wider border-b border-stone-200">
                <th className="py-3.5 px-4">Offer Date</th>
                <th className="py-3.5 px-4">Donor & Mobile</th>
                <th className="py-3.5 px-4 text-right">Offer Amount</th>
                <th className="py-3.5 px-4">Duration</th>
                <th className="py-3.5 px-4">Due Date</th>
                <th className="py-3.5 px-4 text-right">Received</th>
                <th className="py-3.5 px-4 text-right">Balance</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-10 text-center text-stone-500">
                    No pledge records found matching your criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-stone-50/80 transition">
                    <td className="py-3 px-4 whitespace-nowrap text-stone-600">{p.offerDate}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-stone-900">{p.donorName}</p>
                      <p className="text-xs text-stone-500">{p.mobile}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-stone-900">
                      {formatINR(p.offerAmount)}
                    </td>
                    <td className="py-3 px-4 text-stone-600 whitespace-nowrap">{p.duration}</td>
                    <td className="py-3 px-4 text-stone-600 whitespace-nowrap">{p.dueDate}</td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-700">
                      {formatINR(p.receivedAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-amber-700">
                      {formatINR(p.balanceAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeStyle(
                          p.status
                        )}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        {p.balanceAmount > 0 && (
                          <a
                            href={buildWhatsAppReminderUrl(p)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Send WhatsApp Payment Reminder"
                            className="p-1.5 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                        )}

                        {isAdmin && p.balanceAmount > 0 && (
                          <button
                            onClick={() => onOpenPayModal(p)}
                            title="Record Payment"
                            className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg text-xs font-semibold"
                          >
                            <IndianRupee className="w-3 h-3" /> Pay
                          </button>
                        )}

                        <button
                          onClick={() => onOpenReceiptModal(p)}
                          title="Receipts & History"
                          className="p-1.5 text-stone-600 hover:bg-stone-100 rounded-lg"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>

                        {isAdmin && (
                          <>
                            <button
                              onClick={() => onOpenEditModal(p)}
                              title="Edit Pledge"
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeletePledge(p)}
                              title="Delete Pledge"
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}