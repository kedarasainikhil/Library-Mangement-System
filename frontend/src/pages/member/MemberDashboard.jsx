import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  BookMarked,
  Clock,
  IndianRupee,
  Search,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Library,
} from 'lucide-react';
import { memberService } from '../../services/memberService';
import { bookService } from '../../services/bookService';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge, CategoryBadge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const MemberDashboard = () => {
  const { user } = useAuth();
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [history, setHistory] = useState([]);
  const [finesSummary, setFinesSummary] = useState(null);
  const [popularBooks, setPopularBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMemberDashboard = async () => {
    setLoading(true);
    try {
      const [issuedRes, historyRes, finesRes, booksRes] = await Promise.all([
        memberService.getMyIssuedBooks(),
        memberService.getMyHistory(),
        memberService.getMyFines(),
        bookService.getAllBooks({ limit: 4, sort: 'available_desc' }),
      ]);

      if (issuedRes.success) setIssuedBooks(issuedRes.issuedBooks);
      if (historyRes.success) setHistory(historyRes.history);
      if (finesRes.success) setFinesSummary(finesRes.summary);
      if (booksRes.success) setPopularBooks(booksRes.books);
    } catch (err) {
      console.warn('Dashboard load notice:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMemberDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading your library dashboard..." />;
  }

  const overdueCount = issuedBooks.filter((i) => i.isOverdue).length;
  const returnedCount = history.filter((i) => i.status === 'RETURNED').length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold border border-teal-500/30 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Member ID: {user?.member_code || 'LIB-2024-MEM'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-serif tracking-tight">
              Welcome, {user?.name}!
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Access the digital catalog, track your loaned books, check due dates, and explore curated volumes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/member/books"
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5"
            >
              <Search className="w-4 h-4" />
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>

      {/* Reader Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Currently Loaned</span>
          <h4 className="text-2xl font-black text-slate-800 mt-1">{issuedBooks.length} books</h4>
          <p className="text-xs text-slate-500 mt-1">In your active possession</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Total Borrowed</span>
          <h4 className="text-2xl font-black text-emerald-700 mt-1">{history.length} books</h4>
          <p className="text-xs text-slate-500 mt-1">Lifetime borrowing journey</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">Returned on Time</span>
          <h4 className="text-2xl font-black text-teal-700 mt-1">{returnedCount} books</h4>
          <p className="text-xs text-slate-500 mt-1">Returned in good standing</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Outstanding Fines</span>
          <h4 className="text-2xl font-black text-rose-600 mt-1">
            ₹{(finesSummary?.unpaidFines || 0).toFixed(2)}
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            {overdueCount > 0 ? `${overdueCount} overdue item(s)` : 'No overdue items'}
          </p>
        </div>
      </div>

      {/* Section: Currently Loaned Books */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Your Currently Borrowed Books</h3>
            <p className="text-xs text-slate-500 mt-0.5">Keep track of your return due dates</p>
          </div>
          <Link to="/member/my-books" className="text-xs font-bold text-emerald-600 hover:underline">
            View All →
          </Link>
        </div>

        {issuedBooks.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <BookMarked className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">No books currently checked out</p>
            <p className="text-xs text-slate-500 mt-1">Visit the catalog and find your next great read!</p>
            <Link
              to="/member/books"
              className="inline-block mt-3 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {issuedBooks.map((book) => (
              <div
                key={book.issue_id}
                className={`p-4 rounded-2xl border transition-all ${
                  book.isOverdue
                    ? 'bg-rose-50/40 border-rose-200'
                    : 'bg-emerald-50/30 border-emerald-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <CategoryBadge category={book.category} />
                  <StatusBadge status={book.status} />
                </div>
                <h4 className="font-bold text-slate-800 text-sm mt-2">{book.book_title}</h4>
                <p className="text-xs text-slate-500">By {book.author}</p>
                <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Due Date</span>
                    <span className={`font-mono font-bold ${book.isOverdue ? 'text-rose-600' : 'text-slate-800'}`}>
                      {book.due_date}
                    </span>
                  </div>
                  <div className="text-right">
                    {book.isOverdue ? (
                      <span className="text-xs font-bold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-md">
                        {book.overdueDays}d Overdue (₹{book.accruedFine})
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        {book.daysRemaining} days left
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section: Recommended Available Titles */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Available Titles in Catalog</h3>
            <p className="text-xs text-slate-500 mt-0.5">Ready to borrow on library shelves</p>
          </div>
          <Link to="/member/books" className="text-xs font-bold text-emerald-600 hover:underline">
            Explore All 55+ Titles →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularBooks.map((book) => (
            <div
              key={book.book_id}
              className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <CategoryBadge category={book.category} />
                <h4 className="font-bold text-slate-800 text-xs mt-2 line-clamp-2">{book.title}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">{book.author}</p>
              </div>
              <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] font-mono text-emerald-800 font-bold">{book.shelf_location}</span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  {book.available_quantity} available
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
