import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  X,
  Layers,
  LayoutGrid,
  List,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { bookService } from '../../services/bookService';
import { StatusBadge, CategoryBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Pagination } from '../../components/common/Pagination';
import { LoadingSpinner, EmptyState } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const BookManagement = () => {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

  // Filter states
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [sort, setSort] = useState('title_asc');

  // Modal states
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    isbn: '',
    title: '',
    author: '',
    category: 'Computer Science & AI',
    publisher: '',
    publication_year: new Date().getFullYear(),
    quantity: 3,
    shelf_location: 'CS-01',
    description: '',
  });

  const { success, error, info } = useToast();

  const fetchCategories = async () => {
    try {
      const res = await bookService.getCategories();
      if (res.success) setCategories(res.categories);
    } catch (err) {
      console.warn('Could not load categories:', err);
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
      error('Failed to load book catalog.');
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

  const handleOpenAdd = () => {
    setEditingBook(null);
    setFormData({
      isbn: `978-${Math.floor(100000000 + Math.random() * 900000000)}`,
      title: '',
      author: '',
      category: categories[0]?.category_name || 'Computer Science & AI',
      publisher: '',
      publication_year: 2024,
      quantity: 3,
      shelf_location: 'A-01',
      description: '',
    });
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (book) => {
    setEditingBook(book);
    setFormData({
      isbn: book.isbn,
      title: book.title,
      author: book.author,
      category: book.category,
      publisher: book.publisher || '',
      publication_year: book.publication_year || '',
      quantity: book.quantity,
      shelf_location: book.shelf_location,
      description: book.description || '',
    });
    setIsAddEditOpen(true);
  };

  const handleOpenDetails = async (book) => {
    try {
      const res = await bookService.getBookById(book.book_id);
      if (res.success) {
        setSelectedBook(res);
        setIsDetailsOpen(true);
      }
    } catch (err) {
      error('Failed to load book details.');
    }
  };

  const handleSaveBook = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      if (editingBook) {
        const res = await bookService.updateBook(editingBook.book_id, formData);
        if (res.success) {
          success(`Book "${formData.title}" updated successfully!`);
          setIsAddEditOpen(false);
          fetchBooks();
        }
      } else {
        const res = await bookService.createBook(formData);
        if (res.success) {
          success(`Book "${formData.title}" added to library catalog!`);
          setIsAddEditOpen(false);
          fetchBooks();
        }
      }
    } catch (err) {
      error(err.response?.data?.message || 'Error saving book.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteBook = async () => {
    if (!bookToDelete) return;
    setActionLoading(true);

    try {
      const res = await bookService.deleteBook(bookToDelete.book_id);
      if (res.success) {
        success(`Book "${bookToDelete.title}" removed from catalog.`);
        setIsDeleteOpen(false);
        setBookToDelete(null);
        fetchBooks();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Cannot delete book.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setAvailability('');
    setSort('title_asc');
    setPage(1);
    info('Filters reset to default.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
            Book Inventory Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage titles, quantities, shelf codes, and catalog search parameters
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Add New Book
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, author, ISBN..."
              className="w-full pl-10 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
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

          {/* Category Dropdown */}
          <div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white font-medium"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_name}>
                  {c.category_name}
                </option>
              ))}
            </select>
          </div>

          {/* Availability Filter */}
          <div>
            <select
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white font-medium"
            >
              <option value="">All Availability</option>
              <option value="available">Available in Library (&gt; 0)</option>
              <option value="unavailable">All Copies Issued (0 copies)</option>
            </select>
          </div>

          {/* Sorting */}
          <div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white font-medium"
            >
              <option value="title_asc">Sort: Title (A - Z)</option>
              <option value="title_desc">Sort: Title (Z - A)</option>
              <option value="year_desc">Sort: Year (Newest First)</option>
              <option value="year_asc">Sort: Year (Oldest First)</option>
              <option value="available_desc">Sort: Available Copies</option>
            </select>
          </div>
        </div>

        {/* View Switcher & Active Results */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2 text-slate-500 font-medium">
            <span>Found <strong className="text-slate-800">{total}</strong> books</span>
            {(search || category || availability) && (
              <button
                onClick={handleClearFilters}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline ml-2"
              >
                Clear all filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Grid Cards View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <LoadingSpinner message="Loading books from database..." />
      ) : books.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No books match your criteria"
          description="Try modifying your search keywords or clearing genre/availability filters."
          actionText="Reset Filters"
          onAction={handleClearFilters}
        />
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Book Title & Author</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">ISBN</th>
                  <th className="py-3 px-3">Shelf</th>
                  <th className="py-3 px-3 text-center">Available / Total</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {books.map((book) => (
                  <tr key={book.book_id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800 text-sm max-w-[260px] truncate">{book.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{book.author} ({book.publication_year || 'N/A'})</p>
                    </td>
                    <td className="py-3 px-3">
                      <CategoryBadge category={book.category} />
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-500">{book.isbn}</td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-800">{book.shelf_location}</td>
                    <td className="py-3 px-3 text-center">
                      <span className="font-bold text-emerald-700">{book.available_quantity}</span>
                      <span className="text-slate-400"> / {book.quantity}</span>
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={book.available_quantity > 0 ? 'AVAILABLE' : 'UNAVAILABLE'} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleOpenDetails(book)}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(book)}
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Edit Book"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setBookToDelete(book);
                            setIsDeleteOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Book"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 border-t border-slate-100">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={total}
              limit={12}
              onPageChange={(p) => setPage(p)}
            />
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {books.map((book) => (
              <div
                key={book.book_id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <CategoryBadge category={book.category} />
                    <StatusBadge status={book.available_quantity > 0 ? 'AVAILABLE' : 'UNAVAILABLE'} />
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm line-clamp-2 mt-2">{book.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">{book.author}</p>
                  <p className="text-[11px] text-slate-400 font-mono mt-1">ISBN: {book.isbn}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Shelf</span>
                    <span className="font-mono font-bold text-emerald-800">{book.shelf_location}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Stock</span>
                    <span className="font-bold text-slate-700">
                      {book.available_quantity} / {book.quantity}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenDetails(book)}
                      className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-lg"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenEdit(book)}
                      className="p-1.5 text-slate-500 hover:text-amber-600 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setBookToDelete(book);
                        setIsDeleteOpen(true);
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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

      {/* Add / Edit Book Modal */}
      <Modal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        title={editingBook ? `Edit Book: ${editingBook.title}` : 'Add New Book to Library Catalog'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveBook} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ISBN Number *</label>
              <input
                type="text"
                value={formData.isbn}
                onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                placeholder="e.g. 978-0132350884"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category / Genre *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              >
                {categories.map((c) => (
                  <option key={c.category_id} value={c.category_name}>
                    {c.category_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Book Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Clean Code"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Author(s) *</label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                placeholder="e.g. Robert C. Martin"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Publisher</label>
              <input
                type="text"
                value={formData.publisher}
                onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                placeholder="e.g. Prentice Hall"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Publication Year</label>
              <input
                type="number"
                value={formData.publication_year}
                onChange={(e) => setFormData({ ...formData, publication_year: e.target.value })}
                placeholder="2024"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Copies *</label>
              <input
                type="number"
                min="1"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value, 10) || 1 })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Shelf Location *</label>
              <input
                type="text"
                value={formData.shelf_location}
                onChange={(e) => setFormData({ ...formData, shelf_location: e.target.value })}
                placeholder="e.g. CS-A1-04"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Synopsis / Description</label>
            <textarea
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief summary of the book contents and significance..."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddEditOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md transition-all disabled:opacity-50"
            >
              {actionLoading ? 'Saving...' : editingBook ? 'Save Changes' : 'Add Book to Catalog'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Book Details Modal */}
      {selectedBook && (
        <Modal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          title="Book Details & Circulation History"
          maxWidth="max-w-3xl"
        >
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="space-y-1">
                <CategoryBadge category={selectedBook.book.category} />
                <h3 className="text-lg font-bold text-slate-800 mt-1">{selectedBook.book.title}</h3>
                <p className="text-xs text-slate-600 font-medium">By {selectedBook.book.author}</p>
                <p className="text-xs text-slate-400 font-mono">ISBN: {selectedBook.book.isbn}</p>
              </div>

              <div className="flex sm:flex-col items-end gap-2">
                <StatusBadge
                  status={selectedBook.book.available_quantity > 0 ? 'AVAILABLE' : 'UNAVAILABLE'}
                />
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Shelf Location</span>
                  <span className="text-xs font-mono font-bold text-emerald-800">
                    {selectedBook.book.shelf_location}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Inventory</span>
                <span className="text-base font-black text-slate-800">{selectedBook.book.quantity} copies</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <span className="text-[10px] uppercase font-bold text-emerald-600 block">Available</span>
                <span className="text-base font-black text-emerald-700">{selectedBook.book.available_quantity} copies</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <span className="text-[10px] uppercase font-bold text-amber-600 block">Currently Loaned</span>
                <span className="text-base font-black text-amber-700">
                  {selectedBook.book.quantity - selectedBook.book.available_quantity} copies
                </span>
              </div>
            </div>

            {selectedBook.book.description && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Description</h4>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-100">
                  {selectedBook.book.description}
                </p>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Recent Circulation History
              </h4>
              {selectedBook.recentIssues.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No previous circulation history recorded for this book.</p>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                      <tr>
                        <th className="py-2.5 px-3">Member</th>
                        <th className="py-2.5 px-3">Issue Date</th>
                        <th className="py-2.5 px-3">Due Date</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedBook.recentIssues.map((issue) => (
                        <tr key={issue.issue_id}>
                          <td className="py-2.5 px-3 font-medium text-slate-800">
                            {issue.member_name} ({issue.member_code})
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{issue.issue_date}</td>
                          <td className="py-2.5 px-3 text-slate-600">{issue.due_date}</td>
                          <td className="py-2.5 px-3">
                            <StatusBadge status={issue.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsDetailsOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close Details
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteBook}
        title="Confirm Book Deletion"
        message={`Are you sure you want to remove "${bookToDelete?.title}" from the library catalog? This action cannot be undone.`}
        confirmText="Delete Book"
        type="danger"
        loading={actionLoading}
      />
    </div>
  );
};
