import { CheckCircle2, Clock, Truck } from 'lucide-react';

const STATUS_STYLES = {
  Pending: {
    pill: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    dot: 'bg-rose-500',
    Icon: Clock,
  },
  'In Progress': {
    pill: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    dot: 'bg-amber-500',
    Icon: Truck,
  },
  Resolved: {
    pill: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    dot: 'bg-emerald-500',
    Icon: CheckCircle2,
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${cfg.pill}`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{status}</span>
    </span>
  );
}
