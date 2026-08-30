import React, { useState, useEffect } from 'react';
import { Clock, BookOpen, CheckCircle2, History, IndianRupee } from 'lucide-react';
import { memberService } from '../../services/memberService';
import { StatusBadge, CategoryBadge } from '../../components/common/Badge';
import { LoadingSpinner, EmptyState } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const MyHistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const { error } = useToast();

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await memberService.getMyHistory();
      if (res.success) {
        setHistory(res.history);
      }
    } catch (err) {
      error('Failed to load your borrowing history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold border border-teal-200 mb-2">
          <History className="w-3.5 h-3.5" />
          Reading Log
        </div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
          My Borrowing History
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Complete log of all books borrowed, return records, and historical transactions
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading your personal borrowing history..." />
      ) : history.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No past loans recorded"
          description="Your completed and active book loans will be archived here."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Book Title</th>
                  <th className="py-3 px-3">Genre</th>
                  <th className="py-3 px-3">Issue Date</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Return Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Fine Recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((item) => (
                  <tr key={item.issue_id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800 text-sm max-w-[240px] truncate">{item.book_title}</p>
                      <p className="text-[11px] text-slate-500">{item.author}</p>
                    </td>
                    <td className="py-3 px-3">
                      <CategoryBadge category={item.category} />
                    </td>
                    <td className="py-3 px-3 text-slate-600">{item.issue_date}</td>
                    <td className="py-3 px-3 text-slate-600">{item.due_date}</td>
                    <td className="py-3 px-3 font-medium text-slate-700">
                      {item.return_date || <span className="text-amber-600 font-semibold">Active Loan</span>}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-700">
                      {parseFloat(item.fine_amount) > 0 ? (
                        <span className="text-rose-600">₹{parseFloat(item.fine_amount).toFixed(2)}</span>
                      ) : (
                        '₹0.00'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
