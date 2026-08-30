import React, { useState, useEffect } from 'react';
import { BookMarked, Calendar, AlertTriangle, CheckCircle2, MapPin, Clock } from 'lucide-react';
import { memberService } from '../../services/memberService';
import { StatusBadge, CategoryBadge } from '../../components/common/Badge';
import { LoadingSpinner, EmptyState } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const MyIssuedBooksPage = () => {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { error } = useToast();

  const fetchMyIssuedBooks = async () => {
    setLoading(true);
    try {
      const res = await memberService.getMyIssuedBooks();
      if (res.success) {
        setIssuedBooks(res.issuedBooks);
      }
    } catch (err) {
      error('Failed to load your issued books.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyIssuedBooks();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 mb-2">
          <BookMarked className="w-3.5 h-3.5" />
          Active Loans
        </div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
          My Currently Issued Books
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Books currently in your possession, remaining borrowing duration, and return due dates
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Retrieving your active loans..." />
      ) : issuedBooks.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="You have no currently loaned books"
          description="Visit the library catalog to browse and borrow books."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {issuedBooks.map((book) => (
            <div
              key={book.issue_id}
              className={`bg-white rounded-3xl p-6 border shadow-xs transition-all flex flex-col justify-between ${
                book.isOverdue ? 'border-rose-200 ring-2 ring-rose-500/10' : 'border-slate-200/80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <CategoryBadge category={book.category} />
                  <StatusBadge status={book.status} />
                </div>

                <h3 className="font-bold text-slate-800 text-base mt-3">{book.book_title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">By {book.author}</p>
                <p className="text-[11px] text-slate-400 font-mono mt-1">ISBN: {book.isbn}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Borrowed On</span>
                    <span className="font-semibold text-slate-700">{book.issue_date}</span>
                  </div>
                  <div
                    className={`p-2.5 rounded-xl border ${
                      book.isOverdue ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'
                    }`}
                  >
                    <span
                      className={`text-[10px] uppercase font-bold block ${
                        book.isOverdue ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      Return Due
                    </span>
                    <span
                      className={`font-bold font-mono ${
                        book.isOverdue ? 'text-rose-700' : 'text-emerald-800'
                      }`}
                    >
                      {book.due_date}
                    </span>
                  </div>
                </div>

                {/* Status Bar */}
                <div
                  className={`p-3 rounded-xl flex items-center justify-between text-xs font-semibold ${
                    book.isOverdue
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {book.isOverdue ? (
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-emerald-600" />
                    )}
                    <span>
                      {book.isOverdue
                        ? `Overdue by ${book.overdueDays} day(s)`
                        : `${book.daysRemaining} day(s) remaining`}
                    </span>
                  </div>

                  {book.isOverdue && (
                    <span className="font-bold text-rose-700">Accrued Fine: ₹{book.accruedFine}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
