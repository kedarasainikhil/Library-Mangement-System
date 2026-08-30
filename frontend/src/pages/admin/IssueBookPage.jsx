import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  UserCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Search,
  Check,
  Clock,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { bookService } from '../../services/bookService';
import { memberService } from '../../services/memberService';
import { transactionService } from '../../services/transactionService';
import { StatusBadge, CategoryBadge } from '../../components/common/Badge';
import { useToast } from '../../context/ToastContext';

export const IssueBookPage = () => {
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search queries for selectors
  const [memberSearch, setMemberSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');

  // Selected entities
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);

  // Dates
  const todayStr = new Date().toISOString().slice(0, 10);
  const defaultDue = new Date();
  defaultDue.setDate(defaultDue.getDate() + 14);
  const defaultDueStr = defaultDue.toISOString().slice(0, 10);

  const [issueDate, setIssueDate] = useState(todayStr);
  const [dueDate, setDueDate] = useState(defaultDueStr);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { success, error } = useToast();
  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    try {
      const [membersRes, booksRes] = await Promise.all([
        memberService.getAllMembers({ status: 'ACTIVE', limit: 100 }),
        bookService.getAllBooks({ limit: 100 }),
      ]);
      if (membersRes.success) setMembers(membersRes.members);
      if (booksRes.success) setBooks(booksRes.books);
    } catch (err) {
      error('Failed to load members or books for circulation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSetDuration = (days) => {
    const base = new Date(issueDate);
    base.setDate(base.getDate() + days);
    setDueDate(base.toISOString().slice(0, 10));
  };

  const handleIssue = async (e) => {
    e.preventDefault();

    if (!selectedMember) {
      error('Please select a registered library member.');
      return;
    }

    if (!selectedBook) {
      error('Please select a book with available copies.');
      return;
    }

    if (selectedBook.available_quantity <= 0) {
      error(`No copies of "${selectedBook.title}" are currently available in the library.`);
      return;
    }

    setSubmitting(true);

    try {
      const res = await transactionService.issueBook({
        member_id: selectedMember.member_id,
        book_id: selectedBook.book_id,
        issue_date: issueDate,
        due_date: dueDate,
        notes,
      });

      if (res.success) {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.7 },
        });

        success(res.message);
        setTimeout(() => {
          navigate('/admin/transactions');
        }, 1200);
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to issue book.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMembers = members.filter((m) => {
    const q = memberSearch.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.member_code.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.includes(q)
    );
  });

  const filteredBooks = books.filter((b) => {
    const q = bookSearch.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.isbn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 mb-2">
          <ArrowUpRight className="w-3.5 h-3.5" />
          Circulation Desk
        </div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
          Issue Book to Member
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Verify member standing, select available catalog copy, and generate loan transaction
        </p>
      </div>

      <form onSubmit={handleIssue} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Step 1: Select Member */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                  Select Active Member
                </h3>
                {selectedMember && (
                  <button
                    type="button"
                    onClick={() => setSelectedMember(null)}
                    className="text-xs text-rose-600 font-semibold hover:underline"
                  >
                    Change
                  </button>
                )}
              </div>

              {selectedMember ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center flex-shrink-0 text-sm">
                    {selectedMember.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-800 text-sm">{selectedMember.name}</h4>
                      <StatusBadge status={selectedMember.status} />
                    </div>
                    <p className="text-xs font-mono font-bold text-emerald-800 mt-0.5">{selectedMember.member_code}</p>
                    <p className="text-xs text-slate-500 mt-1">{selectedMember.email} • {selectedMember.phone}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder="Search member by name, code, phone..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 border border-slate-100 rounded-xl p-1.5">
                    {filteredMembers.map((m) => (
                      <div
                        key={m.member_id}
                        onClick={() => setSelectedMember(m)}
                        className="p-2.5 rounded-xl hover:bg-emerald-50/80 border border-transparent hover:border-emerald-200 transition-all cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <p className="font-bold text-slate-800 text-xs">{m.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{m.member_code} • {m.phone}</p>
                        </div>
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                          Select
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Select Book */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">2</span>
                  Select Book Copy
                </h3>
                {selectedBook && (
                  <button
                    type="button"
                    onClick={() => setSelectedBook(null)}
                    className="text-xs text-rose-600 font-semibold hover:underline"
                  >
                    Change
                  </button>
                )}
              </div>

              {selectedBook ? (
                <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200/80 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-700 text-white font-bold flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <CategoryBadge category={selectedBook.category} />
                      <span className="text-xs font-bold text-emerald-700">
                        {selectedBook.available_quantity} available
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm mt-1">{selectedBook.title}</h4>
                    <p className="text-xs text-slate-600 font-medium">By {selectedBook.author}</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono mt-1">
                      <span>ISBN: {selectedBook.isbn}</span>
                      <span>Shelf: <strong className="text-emerald-800">{selectedBook.shelf_location}</strong></span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={bookSearch}
                      onChange={(e) => setBookSearch(e.target.value)}
                      placeholder="Search book title, author, ISBN..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 border border-slate-100 rounded-xl p-1.5">
                    {filteredBooks.map((b) => (
                      <div
                        key={b.book_id}
                        onClick={() => b.available_quantity > 0 && setSelectedBook(b)}
                        className={`p-2.5 rounded-xl border transition-all flex items-center justify-between ${
                          b.available_quantity > 0
                            ? 'hover:bg-teal-50/80 border-transparent hover:border-teal-200 cursor-pointer'
                            : 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-100'
                        }`}
                      >
                        <div className="max-w-[240px]">
                          <p className="font-bold text-slate-800 text-xs truncate">{b.title}</p>
                          <p className="text-[10px] text-slate-500">{b.author} • Shelf: {b.shelf_location}</p>
                        </div>
                        <div className="text-right">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              b.available_quantity > 0
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {b.available_quantity > 0 ? `${b.available_quantity} avail` : '0 avail'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Step 3: Loan Dates & Duration */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs flex items-center justify-center font-bold">3</span>
            Set Loan Period & Return Due Date
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Date *</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">Due Date *</label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSetDuration(7)}
                    className="text-[10px] font-bold text-emerald-700 hover:bg-emerald-50 px-1.5 py-0.5 rounded"
                  >
                    +7d
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetDuration(14)}
                    className="text-[10px] font-bold text-emerald-700 hover:bg-emerald-50 px-1.5 py-0.5 rounded"
                  >
                    +14d (std)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetDuration(28)}
                    className="text-[10px] font-bold text-emerald-700 hover:bg-emerald-50 px-1.5 py-0.5 rounded"
                  >
                    +28d
                  </button>
                </div>
              </div>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Transaction Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Clean copy, student research loan"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-slate-900 text-white rounded-3xl shadow-xl">
          <div className="text-xs">
            <span className="text-slate-400 block">Fine Policy Notice:</span>
            <span className="font-semibold text-emerald-300">₹5.00 / day overdue fee applies if returned after due date</span>
          </div>

          <button
            type="submit"
            disabled={submitting || !selectedMember || !selectedBook}
            className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? 'Issuing Book...' : 'Complete Issue Transaction'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
