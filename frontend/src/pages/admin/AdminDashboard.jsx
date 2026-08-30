import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  BookCheck,
  Users,
  AlertTriangle,
  IndianRupee,
  ArrowUpRight,
  ArrowDownLeft,
  PlusCircle,
  UserPlus,
  RefreshCw,
  Library,
  TrendingUp,
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge, CategoryBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [recentIssues, setRecentIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const { error } = useToast();

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await reportService.getDashboardStats();
      if (res.success) {
        setStats(res.stats);
        setCategories(res.categoryDistribution || []);
        setRecentIssues(res.recentIssues || []);
      }
    } catch (err) {
      error('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading && !stats) {
    return <LoadingSpinner message="Loading live library metrics..." />;
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30 mb-2">
              <TrendingUp className="w-3.5 h-3.5" />
              Live Operations Control
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-serif tracking-tight">
              Library Administration Hub
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Monitor catalog availability, circulating loans, member registrations, and outstanding overdue fines.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchDashboardData}
              className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all flex items-center gap-1.5 text-xs font-semibold"
              title="Refresh Stats"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/admin/issues"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5"
            >
              <ArrowUpRight className="w-4 h-4" />
              Issue Book
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Books"
          value={stats?.totalBooks || 0}
          subtitle="Physical inventory copies"
          icon={BookOpen}
          color="emerald"
        />
        <StatCard
          title="Available"
          value={stats?.availableBooks || 0}
          subtitle="Ready to borrow on shelf"
          icon={BookCheck}
          color="emerald"
        />
        <StatCard
          title="Issued Loans"
          value={stats?.issuedBooks || 0}
          subtitle="Currently with members"
          icon={ArrowUpRight}
          color="amber"
        />
        <StatCard
          title="Total Members"
          value={stats?.totalMembers || 0}
          subtitle={`${stats?.activeMembers || 0} active accounts`}
          icon={Users}
          color="slate"
        />
        <StatCard
          title="Overdue Loans"
          value={stats?.overdueBooks || 0}
          subtitle="Exceeded 14-day limit"
          icon={AlertTriangle}
          color="rose"
        />
        <StatCard
          title="Fine Dues"
          value={`₹${(stats?.totalFinePending || 0).toFixed(0)}`}
          subtitle={`₹${(stats?.totalFineCollected || 0).toFixed(0)} collected`}
          icon={IndianRupee}
          color="violet"
        />
      </div>

      {/* Action Shortcuts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/issues"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-500/50 transition-all group flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Circulation</span>
            <h4 className="text-base font-bold text-slate-800 mt-0.5 group-hover:text-emerald-600 transition-colors">
              Issue Book to Member
            </h4>
            <p className="text-xs text-slate-500 mt-1">Assign available copy</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/admin/returns"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-amber-500/50 transition-all group flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">Circulation</span>
            <h4 className="text-base font-bold text-slate-800 mt-0.5 group-hover:text-amber-600 transition-colors">
              Return Book
            </h4>
            <p className="text-xs text-slate-500 mt-1">Process return & calculate fine</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-all">
            <ArrowDownLeft className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/admin/books"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-teal-500/50 transition-all group flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Inventory</span>
            <h4 className="text-base font-bold text-slate-800 mt-0.5 group-hover:text-teal-600 transition-colors">
              Add New Book
            </h4>
            <p className="text-xs text-slate-500 mt-1">Register ISBN & shelf code</p>
          </div>
          <div className="p-3 rounded-xl bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-all">
            <PlusCircle className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/admin/members"
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-purple-500/50 transition-all group flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Membership</span>
            <h4 className="text-base font-bold text-slate-800 mt-0.5 group-hover:text-purple-600 transition-colors">
              Register Member
            </h4>
            <p className="text-xs text-slate-500 mt-1">Create reader profile & card</p>
          </div>
          <div className="p-3 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-all">
            <UserPlus className="w-5 h-5" />
          </div>
        </Link>
      </div>

      {/* Main 2-Column Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recent Circulations (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-800">Recent Circulation Activity</h3>
              <p className="text-xs text-slate-500 mt-0.5">Latest book loan and return events</p>
            </div>
            <Link
              to="/admin/transactions"
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
            >
              View Full History →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold border-y border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-3">Book Title</th>
                  <th className="py-3 px-3">Borrower</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Fine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentIssues.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-slate-400">
                      No recent circulation transactions found.
                    </td>
                  </tr>
                ) : (
                  recentIssues.map((issue) => (
                    <tr key={issue.issue_id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-semibold text-slate-800 max-w-[200px] truncate">
                        {issue.book_title}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-medium text-slate-700">{issue.member_name}</span>
                        <span className="block text-[10px] text-slate-400 font-mono">{issue.member_code}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {new Date(issue.due_date).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={issue.status} />
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-700">
                        {parseFloat(issue.fine_amount) > 0 ? (
                          <span className="text-rose-600">₹{parseFloat(issue.fine_amount).toFixed(2)}</span>
                        ) : (
                          '₹0.00'
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Category Distribution */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-800">Catalog by Category</h3>
            <p className="text-xs text-slate-500 mt-0.5">Inventory distribution across genres</p>
          </div>

          <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[360px] pr-1">
            {categories.map((cat, idx) => {
              const maxCopies = categories[0]?.total_copies || 42;
              const percentage = Math.round((cat.total_copies / maxCopies) * 100);

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 truncate pr-2">{cat.category}</span>
                    <span className="text-slate-500 font-medium whitespace-nowrap">
                      {cat.total_copies} copies ({cat.book_count} titles)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total Categories: 10</span>
            <Link to="/admin/books" className="font-semibold text-emerald-600 hover:underline">
              Manage Catalog →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
