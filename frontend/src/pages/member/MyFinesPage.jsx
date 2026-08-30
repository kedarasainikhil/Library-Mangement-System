import React, { useState, useEffect } from 'react';
import { IndianRupee, AlertTriangle, CheckCircle2, ShieldAlert, Clock, Info } from 'lucide-react';
import { memberService } from '../../services/memberService';
import { StatusBadge } from '../../components/common/Badge';
import { LoadingSpinner, EmptyState } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const MyFinesPage = () => {
  const [finesData, setFinesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { error } = useToast();

  const fetchFines = async () => {
    setLoading(true);
    try {
      const res = await memberService.getMyFines();
      if (res.success) {
        setFinesData(res);
      }
    } catch (err) {
      error('Failed to load your fine records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFines();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Retrieving fine and dues ledger..." />;
  }

  const summary = finesData?.summary || { totalFines: 0, paidFines: 0, unpaidFines: 0, fineRatePerDay: 5 };
  const records = finesData?.fineRecords || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold border border-violet-200 mb-2">
          <IndianRupee className="w-3.5 h-3.5" />
          Dues & Fines Ledger
        </div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
          My Overdue Fines & Receipts
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Review overdue fees, payment confirmations, and library fee policies
        </p>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Outstanding Dues</span>
          <h4 className="text-2xl font-black text-rose-600 mt-1">₹{summary.unpaidFines.toFixed(2)}</h4>
          <p className="text-xs text-slate-500 mt-1">Payable at circulation desk</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Settled / Paid Fines</span>
          <h4 className="text-2xl font-black text-emerald-700 mt-1">₹{summary.paidFines.toFixed(2)}</h4>
          <p className="text-xs text-slate-500 mt-1">Cleared transactions</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Lifetime Generated</span>
          <h4 className="text-2xl font-black text-slate-800 mt-1">₹{summary.totalFines.toFixed(2)}</h4>
          <p className="text-xs text-slate-500 mt-1">Total overdue fees</p>
        </div>
      </div>

      {/* Policy Card */}
      <div className="bg-gradient-to-r from-emerald-950 to-teal-950 text-white rounded-3xl p-6 border border-emerald-800 shadow-xl flex items-start gap-4">
        <div className="p-3 rounded-2xl bg-white/10 text-emerald-300 flex-shrink-0">
          <Info className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold font-serif">Athena Overdue Policy (₹5.00 / day)</h3>
          <p className="text-xs text-emerald-200 leading-relaxed max-w-3xl">
            Books are issued for standard 14-day borrowing cycles. If a book is returned after its due date, an overdue fee of ₹5.00 per day is calculated automatically by the server. Fines can be paid in cash at the library counter upon return.
          </p>
        </div>
      </div>

      {/* Fine Records Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
        <h3 className="text-base font-bold text-slate-800 mb-4">Overdue Transactions Breakdown</h3>

        {records.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">Clean record! No overdue fines</p>
            <p className="text-xs text-slate-500 mt-0.5">All your books have been returned promptly on or before due date.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Book Title</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Return Date</th>
                  <th className="py-3 px-3 text-center">Overdue Days</th>
                  <th className="py-3 px-3 text-right">Fine Amount</th>
                  <th className="py-3 px-4 text-right">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((item) => (
                  <tr key={item.issue_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{item.book_title}</p>
                      <p className="text-[10px] text-slate-400 font-mono">ISBN: {item.isbn}</p>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">{item.due_date}</td>
                    <td className="py-3 px-3 text-slate-700">
                      {item.return_date || <span className="text-rose-600 font-semibold">Active Loan (Late)</span>}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-rose-600">
                      {item.overdue_days} days
                    </td>
                    <td className="py-3 px-3 text-right font-black text-rose-600 text-sm">
                      ₹{item.fine_amount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <StatusBadge status={item.fine_status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
