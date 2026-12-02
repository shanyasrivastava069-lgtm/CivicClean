import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Filter,
  Images,
  MapPin,
  RefreshCw,
  Search,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client';
import BeforeAfterModal from '../components/BeforeAfterModal';
import StatusBadge from '../components/StatusBadge';
import WasteMap from '../components/WasteMap';

const STATUS_OPTIONS = ['All', 'Pending', 'In Progress', 'Resolved'];
const WASTE_OPTIONS = [
  'All',
  'Plastic & Mixed',
  'Organic Waste',
  'Construction Debris',
  'E-Waste',
  'Hazardous / Medical',
];

export default function AdminDashboardPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [wasteFilter, setWasteFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Selected report for map focus & update drawer
  const [activeReport, setActiveReport] = useState(null);
  const [editStatus, setEditStatus] = useState('Pending');
  const [editNotes, setEditNotes] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [compareReport, setCompareReport] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports');
      setReports(res.data.reports || []);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const stats = useMemo(() => {
    const total = reports.length;
    const pending = reports.filter((r) => r.status === 'Pending').length;
    const inProgress = reports.filter((r) => r.status === 'In Progress').length;
    const resolved = reports.filter((r) => r.status === 'Resolved').length;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    return { total, pending, inProgress, resolved, rate };
  }, [reports]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (wasteFilter !== 'All' && r.wasteType !== wasteFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${r.id} ${r.address} ${r.description} ${r.wasteType} ${r.citizenName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, statusFilter, wasteFilter, search]);

  const openEditor = (report) => {
    setActiveReport(report);
    setEditStatus(report.status);
    setEditNotes(report.adminNotes || '');
    setProofFile(null);
    setProofPreview(report.resolvedImageUrl ? resolveAssetUrl(report.resolvedImageUrl) : '');
    setSaveError('');
  };

  const handleProofChange = (file) => {
    if (!file) return;
    setProofFile(file);
    const reader = new FileReader();
    reader.onload = () => setProofPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!activeReport) return;

    setSaving(true);
    setSaveError('');
    try {
      const formData = new FormData();
      formData.append('status', editStatus);
      formData.append('adminNotes', editNotes);
      if (proofFile) {
        formData.append('resolvedImage', proofFile);
      }

      const res = await api.patch(`/reports/${activeReport.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const updated = res.data.report;
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setActiveReport(updated);
      setProofFile(null);
    } catch (err) {
      setSaveError(err.response?.data?.error || 'Failed to update complaint.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Municipal Monitoring Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect geotagged garbage pins, dispatch sanitation crews, and upload cleanup proof.
          </p>
        </div>

        <button
          type="button"
          onClick={loadReports}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Sync Reports
        </button>
      </div>

      {/* Summary Stats Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Reports
            </span>
            <MapPin className="h-4 w-4 text-slate-400" />
          </div>
          <p className="font-display mt-2 text-3xl font-extrabold text-slate-900">{stats.total}</p>
          <p className="mt-1 text-xs text-slate-500">Resolution rate: {stats.rate}%</p>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-700">
              Pending Pickup
            </span>
            <Clock className="h-4 w-4 text-rose-500" />
          </div>
          <p className="font-display mt-2 text-3xl font-extrabold text-rose-700">{stats.pending}</p>
          <p className="mt-1 text-xs text-rose-600">Awaiting crew assignment</p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              In Progress
            </span>
            <Truck className="h-4 w-4 text-amber-500" />
          </div>
          <p className="font-display mt-2 text-3xl font-extrabold text-amber-700">
            {stats.inProgress}
          </p>
          <p className="mt-1 text-xs text-amber-700/80">Crews currently dispatched</p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Resolved
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-display mt-2 text-3xl font-extrabold text-emerald-700">
            {stats.resolved}
          </p>
          <p className="mt-1 text-xs text-emerald-700/80">Verified cleanups closed</p>
        </div>
      </div>

      {/* Interactive Map + Selected Complaint Inspector */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className={activeReport ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Live City Waste Map ({filteredReports.length} pins)
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-600" /> Pending
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> In Progress
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Resolved
                </span>
              </div>
            </div>

            <WasteMap
              reports={filteredReports}
              selectedId={activeReport?.id || null}
              onSelectReport={openEditor}
              heightClass="h-[400px]"
            />
          </div>
        </div>

        {/* Complaint Update Panel */}
        {activeReport && (
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Ticket #{activeReport.id}
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {activeReport.wasteType}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Reported by {activeReport.citizenName} · {activeReport.address}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveReport(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <img
                  src={resolveAssetUrl(activeReport.imageUrl)}
                  alt="Citizen submission"
                  className="h-20 w-28 shrink-0 rounded-xl border border-slate-200 object-cover"
                />
                <p className="text-xs leading-relaxed text-slate-600">{activeReport.description}</p>
              </div>

              {saveError && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              <form onSubmit={handleSaveUpdate} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Update Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Crew Remarks / Resolution Notes
                  </label>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="e.g., Dispatched Ward 14 tipper crew; area sanitized."
                    className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    After-Cleanup Proof Photo
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Upload className="h-4 w-4 text-emerald-600" />
                    <span>{proofFile ? proofFile.name : 'Upload Cleanup Proof Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleProofChange(e.target.files?.[0])}
                    />
                  </label>
                  {proofPreview && (
                    <img
                      src={proofPreview}
                      alt="Cleanup proof preview"
                      className="mt-2 h-24 w-full rounded-xl border border-slate-200 object-cover"
                    />
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Status & Proof'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareReport(activeReport)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Images className="h-4 w-4" />
                    Compare
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Filterable Table */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Filter className="h-4 w-4 text-emerald-600" />
            All Complaints Queue
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search address, citizen, #id..."
                className="w-56 rounded-xl border border-slate-200 py-1.5 pr-3 pl-9 text-xs outline-none focus:border-emerald-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-600"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  Status: {opt}
                </option>
              ))}
            </select>

            <select
              value={wasteFilter}
              onChange={(e) => setWasteFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-600"
            >
              {WASTE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  Type: {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Report</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Citizen</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reported</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-500">
                    Loading complaints...
                  </td>
                </tr>
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-500">
                    No complaints match the current filters.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    className={`transition hover:bg-slate-50/80 ${
                      activeReport?.id === report.id ? 'bg-emerald-50/50' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveAssetUrl(report.imageUrl)}
                          alt={report.wasteType}
                          className="h-11 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">
                            #{report.id} · {report.wasteType}
                          </p>
                          <p className="line-clamp-1 max-w-xs text-xs text-slate-500">
                            {report.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <p className="font-medium">{report.address}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{report.citizenName}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={report.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{report.createdAt}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCompareReport(report)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Photos
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(report)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          Update
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <BeforeAfterModal report={compareReport} onClose={() => setCompareReport(null)} />
    </div>
  );
}
