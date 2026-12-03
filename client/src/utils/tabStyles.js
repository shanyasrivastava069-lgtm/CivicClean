export const STATUS_TABS = ['All', 'Pending', 'In Progress', 'Resolved'];

export const STATUS_TAB_STYLES = {
  All: {
    active: 'border-slate-900 bg-slate-900 text-white shadow-sm shadow-slate-900/20',
    idle: 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900 hover:shadow-xs',
    badgeActive: 'bg-white/20 text-white',
    badgeIdle: 'bg-slate-100 text-slate-600',
  },
  Pending: {
    active: 'border-rose-600 bg-rose-600 text-white shadow-sm shadow-rose-600/25',
    idle: 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 hover:shadow-xs',
    badgeActive: 'bg-white/20 text-white',
    badgeIdle: 'bg-rose-50 text-rose-700',
  },
  'In Progress': {
    active: 'border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/25',
    idle: 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 hover:shadow-xs',
    badgeActive: 'bg-white/20 text-white',
    badgeIdle: 'bg-amber-50 text-amber-800',
  },
  Resolved: {
    active: 'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/25',
    idle: 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-xs',
    badgeActive: 'bg-white/20 text-white',
    badgeIdle: 'bg-emerald-50 text-emerald-700',
  },
};

export const WASTE_TYPES = [
  'Plastic & Mixed',
  'Organic Waste',
  'Construction Debris',
  'E-Waste',
  'Hazardous / Medical',
];

export const WASTE_TAB_STYLES = {
  All: {
    active: 'bg-slate-900 text-white shadow-sm shadow-slate-900/20',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-slate-200 hover:text-slate-900',
  },
  'Plastic & Mixed': {
    active: 'bg-sky-600 text-white shadow-sm shadow-sky-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-sky-50 hover:text-sky-700',
  },
  'Organic Waste': {
    active: 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-emerald-50 hover:text-emerald-700',
  },
  'Construction Debris': {
    active: 'bg-amber-600 text-white shadow-sm shadow-amber-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-amber-50 hover:text-amber-800',
  },
  'E-Waste': {
    active: 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-indigo-50 hover:text-indigo-700',
  },
  'Hazardous / Medical': {
    active: 'bg-rose-600 text-white shadow-sm shadow-rose-600/25',
    idle: 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-rose-50 hover:text-rose-700',
  },
};
