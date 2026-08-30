import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Eye,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  BookMarked,
  IndianRupee,
} from 'lucide-react';
import { memberService } from '../../services/memberService';
import { StatusBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Pagination } from '../../components/common/Pagination';
import { LoadingSpinner, EmptyState } from '../../components/common/LoadingSpinner';
import { useToast } from '../../context/ToastContext';

export const MemberManagement = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  // Modals
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedMemberData, setSelectedMemberData] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    date_of_birth: '',
    status: 'ACTIVE',
    password: 'Member@123',
  });

  const { success, error, info } = useToast();

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await memberService.getAllMembers({ search, status, page, limit: 10 });
      if (res.success) {
        setMembers(res.members);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      }
    } catch (err) {
      error('Failed to load library members.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [search, status, page]);

  const handleOpenAdd = () => {
    setEditingMember(null);
    setFormData({
      name: '',
      email: '',
      phone: '+91 ',
      address: '',
      date_of_birth: '',
      status: 'ACTIVE',
      password: 'Member@123',
    });
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (m) => {
    setEditingMember(m);
    setFormData({
      name: m.name,
      email: m.email,
      phone: m.phone,
      address: m.address || '',
      date_of_birth: m.date_of_birth || '',
      status: m.status,
      password: '',
    });
    setIsAddEditOpen(true);
  };

  const handleOpenDetails = async (m) => {
    try {
      const res = await memberService.getMemberById(m.member_id);
      if (res.success) {
        setSelectedMemberData(res);
        setIsDetailsOpen(true);
      }
    } catch (err) {
      error('Failed to load member profile.');
    }
  };

  const handleToggleStatus = async (m) => {
    try {
      const res = await memberService.toggleMemberStatus(m.member_id);
      if (res.success) {
        success(res.message);
        fetchMembers();
      }
    } catch (err) {
      error('Failed to update member status.');
    }
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      if (editingMember) {
        const res = await memberService.updateMember(editingMember.member_id, formData);
        if (res.success) {
          success(`Member ${formData.name} updated successfully.`);
          setIsAddEditOpen(false);
          fetchMembers();
        }
      } else {
        const res = await memberService.createMember(formData);
        if (res.success) {
          success(`Member ${formData.name} (${res.member_code}) registered!`);
          setIsAddEditOpen(false);
          fetchMembers();
        }
      }
    } catch (err) {
      error(err.response?.data?.message || 'Error saving member.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteMember = async () => {
    if (!memberToDelete) return;
    setActionLoading(true);

    try {
      const res = await memberService.deleteMember(memberToDelete.member_id);
      if (res.success) {
        success(`Member ${memberToDelete.name} removed.`);
        setIsDeleteOpen(false);
        setMemberToDelete(null);
        fetchMembers();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Cannot delete member.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight font-serif">
            Member Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Register new library members, view borrowing status, and manage active privileges
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search member name, code (LIB-...), email, phone..."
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

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active Members</option>
            <option value="INACTIVE">Inactive / Suspended</option>
          </select>
        </div>
      </div>

      {/* Members Table */}
      {loading ? (
        <LoadingSpinner message="Loading member directory..." />
      ) : members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members found"
          description="No registered library members match your search criteria."
          actionText="Clear Search"
          onAction={() => {
            setSearch('');
            setStatus('');
          }}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Member Info</th>
                  <th className="py-3 px-3">Member ID</th>
                  <th className="py-3 px-3">Contact</th>
                  <th className="py-3 px-3 text-center">Active Loans</th>
                  <th className="py-3 px-3 text-right">Fine Dues</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.member_id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {m.name[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{m.name}</p>
                          <p className="text-[11px] text-slate-500">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-800 text-xs">
                      {m.member_code}
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      <p>{m.phone}</p>
                      {m.address && <p className="text-[11px] text-slate-400 truncate max-w-[150px]">{m.address}</p>}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full font-bold text-xs ${
                          m.active_issues_count > 0
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {m.active_issues_count || 0} books
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-700">
                      {parseFloat(m.unpaid_fines) > 0 ? (
                        <span className="text-rose-600">₹{parseFloat(m.unpaid_fines).toFixed(2)}</span>
                      ) : (
                        '₹0.00'
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleOpenDetails(m)}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                          title="View Profile & History"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(m)}
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg"
                          title="Edit Member"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(m)}
                          className="p-1.5 text-slate-500 hover:text-teal-600 hover:bg-teal-50 rounded-lg"
                          title={m.status === 'ACTIVE' ? 'Deactivate Member' : 'Activate Member'}
                        >
                          {m.status === 'ACTIVE' ? (
                            <ToggleRight className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <ToggleLeft className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setMemberToDelete(m);
                            setIsDeleteOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          title="Delete Member"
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
              limit={10}
              onPageChange={(p) => setPage(p)}
            />
          </div>
        </div>
      )}

      {/* Add / Edit Member Modal */}
      <Modal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        title={editingMember ? `Edit Member: ${editingMember.name}` : 'Register New Library Member'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveMember} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Divya Nair"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="divya@example.com"
                disabled={!!editingMember}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={formData.date_of_birth}
                onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Residential Address</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="e.g. 102 Kadavanthra Junction, Kochi"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {!editingMember && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Password</label>
              <input
                type="text"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-mono"
              />
              <p className="text-[10px] text-slate-400 mt-1">Default temporary password for testing: Member@123</p>
            </div>
          )}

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
              {actionLoading ? 'Saving...' : editingMember ? 'Update Member' : 'Register Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Member Details Modal */}
      {selectedMemberData && (
        <Modal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          title="Member Profile & Loan Record"
          maxWidth="max-w-3xl"
        >
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white font-bold text-lg flex items-center justify-center shadow-md shadow-emerald-600/20">
                  {selectedMemberData.member.name[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">{selectedMemberData.member.name}</h3>
                  <p className="text-xs text-slate-500 font-mono">{selectedMemberData.member.member_code}</p>
                </div>
              </div>
              <StatusBadge status={selectedMemberData.member.status} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Lifetime Loans</span>
                <span className="text-base font-black text-slate-800">{selectedMemberData.stats.totalBorrowed}</span>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                <span className="text-[10px] uppercase font-bold text-amber-600 block">Active Loans</span>
                <span className="text-base font-black text-amber-700">{selectedMemberData.stats.activeLoansCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <span className="text-[10px] uppercase font-bold text-emerald-600 block">Returned</span>
                <span className="text-base font-black text-emerald-700">{selectedMemberData.stats.returnedCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-100">
                <span className="text-[10px] uppercase font-bold text-rose-600 block">Unpaid Fines</span>
                <span className="text-base font-black text-rose-700">₹{selectedMemberData.stats.unpaidFines.toFixed(2)}</span>
              </div>
            </div>

            {/* Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50/50 border border-slate-100 flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700 font-medium">{selectedMemberData.member.email}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/50 border border-slate-100 flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700 font-medium">{selectedMemberData.member.phone}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/50 border border-slate-100 flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700 font-medium">{selectedMemberData.member.address || 'Address not listed'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/50 border border-slate-100 flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-slate-700 font-medium">Joined {selectedMemberData.member.registration_date}</span>
              </div>
            </div>

            {/* Issues List */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Borrowing & Loan Records
              </h4>
              {selectedMemberData.allIssues.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No circulation history for this member.</p>
              ) : (
                <div className="overflow-x-auto border border-slate-100 rounded-xl max-h-48">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 sticky top-0">
                      <tr>
                        <th className="py-2.5 px-3">Book Title</th>
                        <th className="py-2.5 px-3">Issued</th>
                        <th className="py-2.5 px-3">Due</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Fine</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedMemberData.allIssues.map((issue) => (
                        <tr key={issue.issue_id}>
                          <td className="py-2 px-3 font-semibold text-slate-800 max-w-[200px] truncate">
                            {issue.book_title}
                          </td>
                          <td className="py-2 px-3 text-slate-600">{issue.issue_date}</td>
                          <td className="py-2 px-3 text-slate-600">{issue.due_date}</td>
                          <td className="py-2 px-3">
                            <StatusBadge status={issue.status} />
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-slate-700">
                            {parseFloat(issue.fine_amount) > 0 ? (
                              <span className="text-rose-600">₹{parseFloat(issue.fine_amount).toFixed(2)}</span>
                            ) : (
                              '₹0.00'
                            )}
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
                Close Profile
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteMember}
        title="Remove Member Account"
        message={`Are you sure you want to remove member "${memberToDelete?.name}" (${memberToDelete?.member_code})? This will delete their account permanently.`}
        confirmText="Delete Member"
        type="danger"
        loading={actionLoading}
      />
    </div>
  );
};
