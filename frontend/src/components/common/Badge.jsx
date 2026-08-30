import React from 'react';

export const StatusBadge = ({ status }) => {
  const s = (status || '').toUpperCase();

  if (s === 'ACTIVE' || s === 'AVAILABLE' || s === 'RETURNED' || s === 'PAID') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
        {status}
      </span>
    );
  }

  if (s === 'ISSUED' || s === 'BORROWED' || s === 'PENDING') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5"></span>
        {status}
      </span>
    );
  }

  if (s === 'OVERDUE' || s === 'INACTIVE' || s === 'UNPAID' || s === 'UNAVAILABLE') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5"></span>
        {status}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
      {status || 'N/A'}
    </span>
  );
};

export const CategoryBadge = ({ category }) => {
  const cat = (category || '').toLowerCase();
  let className = 'badge-category-phi';

  if (cat.includes('computer') || cat.includes('ai')) className = 'badge-category-cs';
  else if (cat.includes('literature') || cat.includes('classic')) className = 'badge-category-lit';
  else if (cat.includes('physics') || cat.includes('astro')) className = 'badge-category-sci';
  else if (cat.includes('psych')) className = 'badge-category-psy';
  else if (cat.includes('business') || cat.includes('econ')) className = 'badge-category-bus';
  else if (cat.includes('math') || cat.includes('stat')) className = 'badge-category-mth';
  else if (cat.includes('history')) className = 'badge-category-his';
  else if (cat.includes('art') || cat.includes('design')) className = 'badge-category-art';
  else if (cat.includes('fiction') || cat.includes('fantasy')) className = 'badge-category-fic';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${className}`}>
      {category || 'General'}
    </span>
  );
};
