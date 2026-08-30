import React from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';

export const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to perform this action?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'danger', // 'danger' | 'warning' | 'primary'
  loading = false,
}) => {
  let Icon = AlertTriangle;
  let iconBg = 'bg-amber-100 text-amber-600';
  let confirmBtnClass = 'bg-emerald-600 hover:bg-emerald-700 text-white';

  if (type === 'danger') {
    Icon = AlertCircle;
    iconBg = 'bg-rose-100 text-rose-600';
    confirmBtnClass = 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20';
  } else if (type === 'primary') {
    Icon = CheckCircle2;
    iconBg = 'bg-emerald-100 text-emerald-600';
    confirmBtnClass = 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20';
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-xl flex-shrink-0 ${iconBg}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
        >
          {cancelText}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all ${confirmBtnClass} ${
            loading ? 'opacity-70 cursor-not-allowed' : ''
          }`}
        >
          {loading ? 'Processing...' : confirmText}
        </button>
      </div>
    </Modal>
  );
};
