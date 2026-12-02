import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Camera,
  CheckCircle2,
  Clock,
  Images,
  MapPin,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client';
import BeforeAfterModal from '../components/BeforeAfterModal';
import StatusBadge from '../components/StatusBadge';

const TABS = ['All', 'Pending', 'In Progress', 'Resolved'];

export default function MyComplaintsPage() {
  const location = useLocation();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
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
    if (statusFilter === 'All') return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter]);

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

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchMyReports}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            to="/report"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-xs hover:bg-emerald-700"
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

      {/* Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              statusFilter === tab
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{tab}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                statusFilter === tab ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {counts[tab]}
            </span>
          </button>
        ))}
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
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {filtered.map((report) => (
            <article
              key={report.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
            >
              {/* Photo Strip: Before & After when resolved */}
              <div
                className={`grid ${report.resolvedImageUrl ? 'grid-cols-2 gap-0.5 bg-slate-200' : 'grid-cols-1'}`}
              >
                <div className="relative h-48 bg-slate-100">
                  <img
                    src={resolveAssetUrl(report.imageUrl)}
                    alt={`Before cleanup for ${report.wasteType}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    Before
                  </span>
                </div>

                {report.resolvedImageUrl && (
                  <div className="relative h-48 bg-slate-100">
                    <img
                      src={resolveAssetUrl(report.resolvedImageUrl)}
                      alt="After cleanup proof"
                      className="h-full w-full object-cover"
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-200"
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
