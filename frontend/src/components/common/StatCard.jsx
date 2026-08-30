import React from 'react';

export const StatCard = ({ title, value, subtitle, icon: Icon, color = 'emerald', trend }) => {
  const colorMap = {
    emerald: {
      bg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      iconBg: 'bg-emerald-600 text-white shadow-emerald-600/20',
      badge: 'bg-emerald-100 text-emerald-800',
    },
    amber: {
      bg: 'bg-amber-50 text-amber-600 border-amber-100',
      iconBg: 'bg-amber-500 text-white shadow-amber-500/20',
      badge: 'bg-amber-100 text-amber-800',
    },
    rose: {
      bg: 'bg-rose-50 text-rose-600 border-rose-100',
      iconBg: 'bg-rose-600 text-white shadow-rose-600/20',
      badge: 'bg-rose-100 text-rose-800',
    },
    slate: {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      iconBg: 'bg-slate-800 text-white shadow-slate-800/20',
      badge: 'bg-slate-200 text-slate-800',
    },
    violet: {
      bg: 'bg-purple-50 text-purple-600 border-purple-100',
      iconBg: 'bg-purple-600 text-white shadow-purple-600/20',
      badge: 'bg-purple-100 text-purple-800',
    },
  };

  const scheme = colorMap[color] || colorMap.emerald;

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">{title}</p>
          <h4 className="text-2xl font-black text-slate-800 mt-1">{value}</h4>
        </div>
        <div className={`p-3 rounded-xl shadow-lg ${scheme.iconBg}`}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-600">
          {trend && (
            <span className={`px-1.5 py-0.5 rounded font-semibold ${scheme.badge}`}>
              {trend}
            </span>
          )}
          <span>{subtitle}</span>
        </div>
      )}
    </div>
  );
};
