import React, { useState, useEffect } from 'react';
import {
  Search,
  BookOpen,
  Filter,
  Eye,
  X,
  Sparkles,
  MapPin,
  Calendar,
  Building,
} from 'lucide-react';
import { bookService } from '../../services/bookService';
import { CategoryBadge, StatusBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { LoadingSpinner, EmptyState } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const BookCatalogPage = () => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [sort, setSort] = useState('title_asc');

  // Detail Modal
  const [selectedBook, setSelectedBook] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const { error } = useToast();

  const fetchCategories = async () => {
    try {
      const res = await bookService.getCategories();
      if (res.success) setCategories(res.categories);
    } catch (err) {
      console.warn('Categories load notice:', err);
    }
  };

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await bookService.getAllBooks({
        search,
        category,
        availability,
        sort,
        page,
        limit: 12,
      });
      if (res.success) {
        setBooks(res.books);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      }
    } catch (err) {
      error('Failed to load library catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [search, category, availability, sort, page]);

  const handleOpenDetail = (book) => {
    setSelectedBook(book);
    setIsDetailOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          Athena Digital Catalog
        </div>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
          Browse Library Catalog
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Explore over 55+ books spanning Computer Science, Literature, Science, Psychology, and Philosophy
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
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
              placeholder="Search by title, author, ISBN..."
              className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-2.5 text-slate-400">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category */}
          <div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">All Genres</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_name}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </div>

          {/* Availability */}
          <div>
            <select
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">All Availability</option>
              <option value="available">Available to Borrow Now</option>
              <option value="unavailable">All Copies Checked Out</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="title_asc">Title (A - Z)</option>
              <option value="title_desc">Title (Z - A)</option>
              <option value="year_desc">Publication Year (Newest)</option>
              <option value="available_desc">Availability (Highest Stock)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>Found <strong className="text-slate-800">{total}</strong> titles in catalog</span>
          {(search || category || availability) && (
            <button
              onClick={() => {
                setSearch('');
                setCategory('');
                setAvailability('');
                setPage(1);
              }}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <LoadingSpinner message="Searching catalog..." />
      ) : books.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No catalog matches found"
          description="Try broadening your search query or selecting a different category."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {books.map((book) => (
              <div
                key={book.book_id}
                onClick={() => handleOpenDetail(book)}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-lg hover:border-emerald-500/40 transition-all cursor-pointer flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <CategoryBadge category={book.category} />
                    <StatusBadge status={book.available_quantity > 0 ? 'AVAILABLE' : 'UNAVAILABLE'} />
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm line-clamp-2 mt-2 group-hover:text-emerald-600 transition-colors">
                    {book.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">{book.author}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Shelf</span>
                    <span className="font-mono font-bold text-emerald-800">{book.shelf_location}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Status</span>
                    <span
                      className={`font-bold ${
                        book.available_quantity > 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {book.available_quantity > 0 ? `${book.available_quantity} on shelf` : 'Loaned out'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-3 rounded-2xl border border-slate-200">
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

      {/* Book Detail Modal */}
      {selectedBook && (
        <Modal
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          title="Book Details & Location"
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
              <div className="flex items-start justify-between">
                <CategoryBadge category={selectedBook.category} />
                <StatusBadge status={selectedBook.available_quantity > 0 ? 'AVAILABLE' : 'UNAVAILABLE'} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mt-2">{selectedBook.title}</h3>
              <p className="text-xs text-slate-600 font-medium">By {selectedBook.author}</p>
              <p className="text-xs text-slate-400 font-mono">ISBN: {selectedBook.isbn}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Shelf Location</span>
                <span className="font-mono font-bold text-emerald-800 text-sm">{selectedBook.shelf_location}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Publisher</span>
                <span className="font-semibold text-slate-700">{selectedBook.publisher || 'N/A'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Available Copies</span>
                <span className="font-bold text-emerald-700 text-sm">
                  {selectedBook.available_quantity} / {selectedBook.quantity}
                </span>
              </div>
            </div>

            {selectedBook.description && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Synopsis</h4>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                  {selectedBook.description}
                </p>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
              <span className="font-bold">How to borrow:</span> Visit the front circulation desk with this book's shelf code (<strong>{selectedBook.shelf_location}</strong>) and your Member ID.
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsDetailOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
