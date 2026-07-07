import React from 'react';

const colorMap = {
  indigo: 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-300',
  green: 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-300',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300',
  pink: 'bg-pink-50 text-pink-600 dark:bg-pink-900/30 dark:text-pink-300',
  cyan: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-300',
  red: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300',
};

const StatCard = ({ icon: Icon, label, value, sublabel, color = 'indigo' }) => {
  return (
    <div className="card flex items-center gap-4 p-5 transition-shadow hover:shadow-card-hover">
      <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${colorMap[color]}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
          {label}
        </p>
        <p className="mt-0.5 truncate text-2xl font-bold text-slate-800 dark:text-white">{value}</p>
        {sublabel && <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{sublabel}</p>}
      </div>
    </div>
  );
};

export default StatCard;
