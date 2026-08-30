import React, { useState, useEffect } from 'react';
import {
  ArrowDownLeft,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  IndianRupee,
  BookOpen,
  User,
  X,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { transactionService } from '../../services/transactionService';
import { StatusBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { LoadingSpinner, EmptyState } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const ReturnBookPage = () => {
  const [activeIssues, setActiveIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Selected for return
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [returnDate, setReturnDate] = useState(new Date().toISOString().slice(0, 10));
  const [fineStatus, setFineStatus] = useState('PAID');
  const [returnNotes, setReturnNotes] = useState('');
  const [finePreview, setFinePreview] = useState(null);
  const [processing, setProcessing] = useState(false);

  const { success, error } = useToast();

  const fetchActiveIssues = async () => {
    setLoading(true);
    try {
      const res = await transactionService.getActiveIssues({ search });
      if (res.success) {
        setActiveIssues(res.activeIssues);
      }
    } catch (err) {
      error('Failed to load active book issues.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveIssues();
  }, [search]);

  const handleOpenReturn = async (issue) => {
    setSelectedIssue(issue);
    setReturnDate(new Date().toISOString().slice(0, 10));
    setReturnNotes('');
    setFineStatus('PAID');
    setIsReturnModalOpen(true);

    try {
      const preview = await transactionService.previewFine(issue.issue_id, new Date().toISOString().slice(0, 10));
      if (preview.success) setFinePreview(preview);
    } catch (err) {
      console.warn('Could not preview fine:', err);
    }
  };

  const handleDateChange = async (newDate) => {
    setReturnDate(newDate);
    if (selectedIssue) {
      try {
        const preview = await transactionService.previewFine(selectedIssue.issue_id, newDate);
        if (preview.success) setFinePreview(preview);
      } catch (err) {
        console.warn('Could not preview fine:', err);
      }
    }
  };

  const handleConfirmReturn = async (e) => {
    e.preventDefault();
    if (!selectedIssue) return;
    setProcessing(true);

    try {
      const res = await transactionService.processReturn(selectedIssue.issue_id, {
        return_date: returnDate,
        fine_status: fineStatus,
        notes: returnNotes,
      });

      if (res.success) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });

        success(res.message);
        setIsReturnModalOpen(false);
        setSelectedIssue(null);
        fetchActiveIssues();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to process return.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-200 mb-2">
          <ArrowDownLeft className="w-3.5 h-3.5" />
          Circulation Desk
        </div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
          Return Book & Calculate Fines
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Process returned catalog copies, compute overdue days, and collect or record outstanding fines
        </p>
      </div>

      {/* Search Input */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search active loan by borrower name, member code (LIB-...), book title, ISBN..."
            className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
          {activeIssues.length} active unreturned loans
        </span>
      </div>

      {/* Active Loans Table */}
      {loading ? (
        <LoadingSpinner message="Scanning active book issues..." />
      ) : activeIssues.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="All books are safely returned"
          description="There are no active or overdue unreturned loans currently outstanding."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Book Details</th>
                  <th className="py-3 px-3">Borrower / Member</th>
                  <th className="py-3 px-3">Issued Date</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Accrued Fine</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeIssues.map((issue) => (
                  <tr
                    key={issue.issue_id}
                    className={`hover:bg-slate-50/70 transition-colors ${
                      issue.isOverdue ? 'bg-rose-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800 text-sm max-w-[240px] truncate">{issue.book_title}</p>
                      <p className="text-[11px] text-slate-500 font-mono">ISBN: {issue.isbn} • Shelf: {issue.shelf_location}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-800">{issue.member_name}</p>
                      <p className="text-[11px] text-emerald-800 font-mono font-bold">{issue.member_code}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-medium">{issue.issue_date}</td>
                    <td className="py-3 px-3">
                      <span className={`font-semibold ${issue.isOverdue ? 'text-rose-600 font-bold' : 'text-slate-700'}`}>
                        {issue.due_date}
                      </span>
                      {issue.isOverdue && (
                        <span className="block text-[10px] text-rose-500 font-semibold">
                          ({issue.overdueDays} days late)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={issue.status} />
                    </td>
                    <td className="py-3 px-3 text-right font-bold">
                      {issue.currentFine > 0 ? (
                        <span className="text-rose-600">₹{issue.currentFine.toFixed(2)}</span>
                      ) : (
                        <span className="text-emerald-600">₹0.00</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleOpenReturn(issue)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                          issue.isOverdue
                            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                        }`}
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        Process Return
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Return Process Modal */}
      {selectedIssue && (
        <Modal
          isOpen={isReturnModalOpen}
          onClose={() => setIsReturnModalOpen(false)}
          title="Process Book Return"
          maxWidth="max-w-xl"
        >
          <form onSubmit={handleConfirmReturn} className="space-y-4">
            {/* Book & Member Info Card */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Book Title</span>
                <span className="font-bold text-slate-800 text-sm truncate max-w-[240px]">
                  {selectedIssue.book_title}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Borrower</span>
                <span className="font-semibold text-slate-800">
                  {selectedIssue.member_name} ({selectedIssue.member_code})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Due Date</span>
                <span className="font-mono font-bold text-slate-800">{selectedIssue.due_date}</span>
              </div>
            </div>

            {/* Return Date Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Actual Return Date *</label>
              <input
                type="date"
                value={returnDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            {/* Dynamic Fine Calculation Banner */}
            {finePreview && (
              <div
                className={`p-4 rounded-2xl border ${
                  finePreview.isOverdue
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {finePreview.isOverdue ? (
                      <AlertTriangle className="w-5 h-5 text-rose-600" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    )}
                    <div>
                      <p className="text-xs font-bold">
                        {finePreview.isOverdue
                          ? `Book is ${finePreview.overdueDays} day(s) overdue`
                          : 'Returned on time (No Fine)'}
                      </p>
                      <p className="text-[11px] opacity-80">
                        {finePreview.isOverdue
                          ? `${finePreview.overdueDays} days × ₹${finePreview.fineRatePerDay}/day rate`
                          : 'Within normal borrowing period'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold tracking-wider block opacity-70">
                      Calculated Fine
                    </span>
                    <span className="text-xl font-black">{finePreview.formattedFine}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Fine Payment Status Choice if fine > 0 */}
            {finePreview && finePreview.isOverdue && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fine Collection Status *</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFineStatus('PAID')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      fineStatus === 'PAID'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Paid in Cash/UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => setFineStatus('UNPAID')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      fineStatus === 'UNPAID'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Mark Unpaid (Due)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFineStatus('WAIVED')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      fineStatus === 'WAIVED'
                        ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Waived by Admin
                  </button>
                </div>
              </div>
            )}

            {/* Return Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Return Notes</label>
              <input
                type="text"
                value={returnNotes}
                onChange={(e) => setReturnNotes(e.target.value)}
                placeholder="e.g. Good condition, returned at front counter"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsReturnModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={processing}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md transition-all disabled:opacity-50"
              >
                {processing ? 'Processing Return...' : 'Confirm Return & Restore Stock'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
