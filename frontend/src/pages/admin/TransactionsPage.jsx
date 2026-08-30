import React, { useState, useEffect } from 'react';
import {
  History,
  Search,
  Filter,
  Download,
  Printer,
  Calendar,
  X,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { transactionService } from '../../services/transactionService';
import { reportService } from '../../services/reportService';
import { StatusBadge } from '../../components/common/Badge';
import { Pagination } from '../../components/common/Pagination';
import { LoadingSpinner, EmptyState } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const TransactionsPage = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { success, error, info } = useToast();

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await transactionService.getAllIssues({
        search,
        status,
        dateFrom,
        dateTo,
        page,
        limit: 12,
      });
      if (res.success) {
        setIssues(res.issues);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      }
    } catch (err) {
      error('Failed to load transaction records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [search, status, dateFrom, dateTo, page]);

  const handleExportCsv = async () => {
    try {
      const blob = await reportService.exportCsv('transactions');
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Athena_Transactions_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      success('Transaction log exported to CSV successfully!');
    } catch (err) {
      error('CSV export failed.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleToggleFineStatus = async (issue, newStatus) => {
    try {
      const res = await transactionService.updateFineStatus(issue.issue_id, newStatus);
      if (res.success) {
        success(res.message);
        fetchTransactions();
      }
    } catch (err) {
      error('Could not update fine status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
            Circulation & Loan History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit trail of all book issues, return timestamps, and fine receipts
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
          >
            <Printer className="w-4 h-4" />
            Print Log
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search member, code, book, ISBN..."
              className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-2.5 text-slate-400">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="ISSUED">Active Loans (ISSUED)</option>
              <option value="OVERDUE">Overdue Loans</option>
              <option value="RETURNED">Returned Books</option>
            </select>
          </div>

          {/* Date From */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400">From</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full py-1.5 bg-transparent text-xs text-slate-700 focus:outline-none"
            />
          </div>

          {/* Date To */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400">To</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full py-1.5 bg-transparent text-xs text-slate-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>Found <strong className="text-slate-800">{total}</strong> total transactions</span>
          {(search || status !== 'ALL' || dateFrom || dateTo) && (
            <button
              onClick={() => {
                setSearch('');
                setStatus('ALL');
                setDateFrom('');
                setDateTo('');
                setPage(1);
              }}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <LoadingSpinner message="Retrieving transaction records..." />
      ) : issues.length === 0 ? (
        <EmptyState
          icon={History}
          title="No transaction records found"
          description="No issues or returns match your current filter settings."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Issue ID</th>
                  <th className="py-3 px-3">Borrower / Member</th>
                  <th className="py-3 px-3">Book Title</th>
                  <th className="py-3 px-3">Issue Date</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Return Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Fine Amount</th>
                  <th className="py-3 px-4 text-right no-print">Fine Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {issues.map((issue) => (
                  <tr key={issue.issue_id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-500">#{issue.issue_id}</td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-800">{issue.member_name}</p>
                      <p className="text-[11px] text-emerald-800 font-mono font-bold">{issue.member_code}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-800 max-w-[200px] truncate">{issue.book_title}</p>
                      <p className="text-[10px] text-slate-400 font-mono">ISBN: {issue.isbn}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-600">{issue.issue_date}</td>
                    <td className="py-3 px-3 text-slate-600">{issue.due_date}</td>
                    <td className="py-3 px-3 font-medium text-slate-700">
                      {issue.return_date || <span className="text-slate-400 italic">Not Returned</span>}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={issue.status} />
                    </td>
                    <td className="py-3 px-3 text-right font-bold">
                      {parseFloat(issue.fine_amount) > 0 ? (
                        <span className="text-rose-600">₹{parseFloat(issue.fine_amount).toFixed(2)}</span>
                      ) : (
                        '₹0.00'
                      )}
                    </td>
                    <td className="py-3 px-4 text-right no-print">
                      {parseFloat(issue.fine_amount) > 0 ? (
                        <div className="inline-flex items-center gap-1.5">
                          <StatusBadge status={issue.fine_status} />
                          {issue.fine_status === 'UNPAID' && (
                            <button
                              onClick={() => handleToggleFineStatus(issue, 'PAID')}
                              className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 underline"
                              title="Mark as Paid"
                            >
                              Collect
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">N/A</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 border-t border-slate-100 no-print">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={total}
              limit={12}
              onPageChange={(p) => setPage(p)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
