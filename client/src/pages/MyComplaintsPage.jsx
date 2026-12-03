import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Clock,
  Images,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client';
import BeforeAfterModal from '../components/BeforeAfterModal';
import StatusBadge from '../components/StatusBadge';
import {
  STATUS_TABS,
  STATUS_TAB_STYLES,
  WASTE_TAB_STYLES,
  WASTE_TYPES,
} from '../utils/tabStyles';

const WASTE_FILTERS = ['All', ...WASTE_TYPES];

export default function MyComplaintsPage() {
  const location = useLocation();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [wasteFilter, setWasteFilter] = useState('All');
  const [viewLayout, setViewLayout] = useState('grid');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showCreatedBanner, setShowCreatedBanner] = useState(Boolean(location.state?.created));

  const fetchMyReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports');
      setReports(res.data.reports || []);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyReports();
  }, []);

  const counts = useMemo(() => {
    return {
      All: reports.length,
      Pending: reports.filter((r) => r.status === 'Pending').length,
      'In Progress': reports.filter((r) => r.status === 'In Progress').length,
      Resolved: reports.filter((r) => r.status === 'Resolved').length,
    };
  }, [reports]);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (wasteFilter !== 'All' && r.wasteType !== wasteFilter) return false;
      return true;
    });
  }, [reports, statusFilter, wasteFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            My Complaints
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track live cleanup progress and verify resolved spots with Before &amp; After photos.
          </p>
        </div>

        <div className="flex w-full items-center gap-2.5 sm:w-auto">
          <button
            type="button"
            onClick={fetchMyReports}
            className="group inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-xs active:scale-[0.98] sm:flex-none"
          >
            <RefreshCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
            Refresh
          </button>
          <Link
            to="/report"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/20 active:scale-[0.98] sm:flex-none"
          >
            <Plus className="h-4 w-4" />
            Report Garbage
          </Link>
        </div>
      </div>

      {showCreatedBanner && (
        <div className="mt-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Report submitted! Municipal sanitation teams have received your GPS-tagged complaint.
          </span>
          <button
            type="button"
            onClick={() => setShowCreatedBanner(false)}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Status Tabs + Layout Switch */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const style = STATUS_TAB_STYLES[tab];
            const isActive = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200 active:scale-[0.96] ${
                  isActive ? style.active : style.idle
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                    isActive ? style.badgeActive : style.badgeIdle
                  }`}
                >
                  {counts[tab]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setViewLayout('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
              viewLayout === 'grid'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setViewLayout('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
              viewLayout === 'list'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
        </div>
      </div>

      {/* Waste Category Filter Tabs */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-400">Category:</span>
        {WASTE_FILTERS.map((type) => {
          const style = WASTE_TAB_STYLES[type];
          return (
            <button
              key={type}
              type="button"
              onClick={() => setWasteFilter(type)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                wasteFilter === type ? style.active : style.idle
              }`}
            >
              {type}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="mt-10 flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Camera className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="font-display mt-3 text-lg font-bold text-slate-900">
            No complaints in this view
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Spot illegal dumping or an overflowing bin? Capture a quick photo to get it cleaned.
          </p>
          <Link
            to="/report"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Submit First Report
          </Link>
        </div>
      ) : (
        <div className={`mt-6 grid gap-5 ${viewLayout === 'grid' ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
          {filtered.map((report) => (
            <article
              key={report.id}
              className={`group flex overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg ${
                viewLayout === 'list' ? 'flex-col sm:flex-row' : 'flex-col'
              }`}
            >
              {/* Photo Strip: Before & After when resolved */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelectedReport(report)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedReport(report);
                  }
                }}
                className={`relative grid cursor-pointer overflow-hidden ${
                  report.resolvedImageUrl ? 'grid-cols-2 gap-0.5 bg-slate-200' : 'grid-cols-1'
                } ${viewLayout === 'list' ? 'sm:w-72 sm:shrink-0' : ''}`}
              >
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={resolveAssetUrl(report.imageUrl)}
                    alt={`Before cleanup for ${report.wasteType}`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    Before
                  </span>
                </div>

                {report.resolvedImageUrl && (
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <img
                      src={resolveAssetUrl(report.resolvedImageUrl)}
                      alt="After cleanup proof"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-emerald-600/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      After Cleanup
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      #{report.id} · {report.wasteType}
                    </span>
                    <StatusBadge status={report.status} />
                  </div>

                  <p className="mt-2.5 text-sm font-medium text-slate-900">{report.description}</p>

                  <div className="mt-3 space-y-1 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{report.address}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>Reported: {report.createdAt}</span>
                    </p>
                  </div>

                  {report.adminNotes && (
                    <div className="mt-3 rounded-xl bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                      <span className="font-bold">Crew Note: </span>
                      {report.adminNotes}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="font-mono text-[11px] text-slate-400">
                    {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedReport(report)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-600 hover:text-white hover:shadow-xs active:scale-[0.97]"
                  >
                    <Images className="h-3.5 w-3.5" />
                    {report.resolvedImageUrl ? 'Compare Before & After' : 'Inspect Photo'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <BeforeAfterModal report={selectedReport} onClose={() => setSelectedReport(null)} />
    </div>
  );
}
