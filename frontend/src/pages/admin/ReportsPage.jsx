import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  BookOpen,
  Users,
  IndianRupee,
  Download,
  Printer,
  TrendingUp,
  Award,
  Calendar,
  Layers,
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import { CategoryBadge, StatusBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const ReportsPage = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'books' | 'members' | 'fines'

  const { success, error } = useToast();

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await reportService.getDetailedReports();
      if (res.success) {
        setReportData(res);
      }
    } catch (err) {
      error('Failed to generate report analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExport = async (type) => {
    try {
      const blob = await reportService.exportCsv(type);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Athena_${type}_Report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      success(`${type.toUpperCase()} report exported successfully!`);
    } catch (err) {
      error('Export failed.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading && !reportData) {
    return <LoadingSpinner message="Generating real-time analytics reports..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
            Analytics & Reports
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational business intelligence, category demand, reader engagement, and revenue audits
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            onClick={() => handleExport('books')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Export Books CSV
          </button>
          <button
            onClick={() => handleExport('members')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Export Members CSV
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 no-print">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'overview'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Executive Overview
        </button>
        <button
          onClick={() => setActiveTab('books')}
          className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'books'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Book Popularity & Genres
        </button>
        <button
          onClick={() => setActiveTab('members')}
          className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'members'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Member Activity & Debtors
        </button>
        <button
          onClick={() => setActiveTab('fines')}
          className={`pb-3 px-3 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'fines'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Fine Revenue Breakdown
        </button>
      </div>

      {/* Tab 1: Executive Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Fines Generated</span>
              <h3 className="text-2xl font-black text-slate-800 mt-1">₹{Number(reportData.fineSummary.total_fine_generated || 0).toFixed(2)}</h3>
              <p className="text-xs text-slate-500 mt-1">Across all overdue transactions</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Collected Fines</span>
              <h3 className="text-2xl font-black text-emerald-700 mt-1">₹{Number(reportData.fineSummary.fine_collected || 0).toFixed(2)}</h3>
              <p className="text-xs text-slate-500 mt-1">Realized library revenue</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Outstanding Dues</span>
              <h3 className="text-2xl font-black text-rose-600 mt-1">₹{Number(reportData.fineSummary.fine_outstanding || 0).toFixed(2)}</h3>
              <p className="text-xs text-slate-500 mt-1">Unpaid by borrowers</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">Total Genre Categories</span>
              <h3 className="text-2xl font-black text-teal-700 mt-1">{reportData.bookReport.length}</h3>
              <p className="text-xs text-slate-500 mt-1">Specialized literature fields</p>
            </div>
          </div>

          {/* Monthly Trends Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
            <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Monthly Circulation Dynamics
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Period (Month)</th>
                    <th className="py-3 px-3">Total Issues</th>
                    <th className="py-3 px-3">Returned Copies</th>
                    <th className="py-3 px-3">Overdue Count</th>
                    <th className="py-3 px-3">Return Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportData.issueReport.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">{item.month}</td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{item.total_issues} loans</td>
                      <td className="py-3 px-3 text-emerald-700 font-semibold">{item.returned_count} books</td>
                      <td className="py-3 px-3 text-rose-600 font-semibold">{item.overdue_count} loans</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          {Math.round((item.returned_count / (item.total_issues || 1)) * 100)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Book Popularity & Category Breakdown */}
      {activeTab === 'books' && (
        <div className="space-y-6">
          {/* Most Borrowed Top 10 */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
            <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Most Frequently Borrowed Volumes (Top 10)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-3">Book Title</th>
                    <th className="py-3 px-3">Author</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3 text-center">Available / Total</th>
                    <th className="py-3 px-4 text-right">Lifetime Borrows</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportData.mostBorrowed.map((b, idx) => (
                    <tr key={b.book_id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                          idx === 0 ? 'bg-amber-100 text-amber-800 font-black' : 'bg-slate-100 text-slate-600'
                        }`}>
                          #{idx + 1}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-800">{b.title}</td>
                      <td className="py-3 px-3 text-slate-600">{b.author}</td>
                      <td className="py-3 px-3">
                        <CategoryBadge category={b.category} />
                      </td>
                      <td className="py-3 px-3 text-center font-semibold text-slate-700">
                        {b.available_quantity} / {b.quantity}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-700 text-sm">
                        {b.borrow_count} times
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Category Inventory Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
            <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-600" />
              Category Inventory & Utilization
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Category Name</th>
                    <th className="py-3 px-3 text-center">Titles</th>
                    <th className="py-3 px-3 text-center">Total Copies</th>
                    <th className="py-3 px-3 text-center">Available</th>
                    <th className="py-3 px-3 text-center">Currently Loaned</th>
                    <th className="py-3 px-4 text-right">Circulation Ratio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportData.bookReport.map((cat, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-slate-800">{cat.category}</td>
                      <td className="py-3 px-3 text-center text-slate-600">{cat.total_titles}</td>
                      <td className="py-3 px-3 text-center font-bold text-slate-700">{cat.total_copies}</td>
                      <td className="py-3 px-3 text-center text-emerald-700 font-bold">{cat.available_copies}</td>
                      <td className="py-3 px-3 text-center text-amber-700 font-bold">{cat.issued_copies}</td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-700">
                        {Math.round((cat.issued_copies / (cat.total_copies || 1)) * 100)}% active
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Member Reports */}
      {activeTab === 'members' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            Top Reader Engagement & Outstanding Dues
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Member Name</th>
                  <th className="py-3 px-3">Member ID</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3 text-center">Lifetime Borrows</th>
                  <th className="py-3 px-3 text-center">Active Loans</th>
                  <th className="py-3 px-3 text-right">Outstanding Fines</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reportData.memberReport.map((m) => (
                  <tr key={m.member_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-800">{m.name}</td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-800">{m.member_code}</td>
                    <td className="py-3 px-3 text-slate-500">{m.email}</td>
                    <td className="py-3 px-3 text-center font-bold text-slate-700">{m.total_borrowed}</td>
                    <td className="py-3 px-3 text-center font-semibold text-amber-700">{m.active_issues}</td>
                    <td className="py-3 px-3 text-right font-bold">
                      {parseFloat(m.total_fines) > 0 ? (
                        <span className="text-rose-600">₹{parseFloat(m.total_fines).toFixed(2)}</span>
                      ) : (
                        '₹0.00'
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={m.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Fine Breakdown */}
      {activeTab === 'fines' && (
        <div className="space-y-6">
          <div className="bg-emerald-950 text-white rounded-3xl p-6 border border-emerald-900 shadow-xl">
            <h3 className="text-lg font-bold font-serif">Overdue Fine Policy & Rate Structure</h3>
            <p className="text-xs text-emerald-300 mt-1 max-w-2xl leading-relaxed">
              Loans exceeding the 14-day borrowing window accrue a daily fee of ₹5.00/day. Fines can be paid in cash at the counter or recorded to the member's account.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <span className="text-[10px] text-emerald-300 uppercase font-bold block">Standard Fine Rate</span>
                <span className="text-2xl font-black">₹5.00 / day</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <span className="text-[10px] text-emerald-300 uppercase font-bold block">Total Overdue Events</span>
                <span className="text-2xl font-black">{reportData.fineSummary.total_fined_transactions || 6}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                <span className="text-[10px] text-emerald-300 uppercase font-bold block">Collection Efficiency</span>
                <span className="text-2xl font-black">
                  {Math.round(
                    (Number(reportData.fineSummary.fine_collected || 0) /
                      (Number(reportData.fineSummary.total_fine_generated || 1))) *
                      100
                  )}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
