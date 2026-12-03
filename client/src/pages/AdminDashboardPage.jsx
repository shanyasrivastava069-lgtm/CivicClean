import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  Columns2,
  Download,
  Filter,
  Images,
  List,
  Loader2,
  Map as MapIcon,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client';
import BeforeAfterModal from '../components/BeforeAfterModal';
import StatusBadge from '../components/StatusBadge';
import WasteMap from '../components/WasteMap';
import { prepareUploadImage } from '../utils/imageUpload';
import { STATUS_TABS, STATUS_TAB_STYLES, WASTE_TYPES } from '../utils/tabStyles';

const WASTE_OPTIONS = ['All', ...WASTE_TYPES];
const WORKSPACE_TABS = [
  { id: 'split', label: 'Split View', Icon: Columns2 },
  { id: 'map', label: 'Map Focus', Icon: MapIcon },
  { id: 'queue', label: 'Queue Focus', Icon: List },
];

export default function AdminDashboardPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [wasteFilter, setWasteFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [workspaceTab, setWorkspaceTab] = useState('split');

  const proofCameraInputRef = useRef(null);
  const proofGalleryInputRef = useRef(null);
  const restoreInputRef = useRef(null);

  // Selected report for map focus & update drawer
  const [activeReport, setActiveReport] = useState(null);
  const [editStatus, setEditStatus] = useState('Pending');
  const [editNotes, setEditNotes] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [proofConverting, setProofConverting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [compareReport, setCompareReport] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupBanner, setBackupBanner] = useState(null);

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

  const handleProofChange = async (file) => {
    if (!file) return;
    setSaveError('');
    setProofConverting(true);
    try {
      const prepared = await prepareUploadImage(file);
      if (prepared) {
        setProofFile(prepared.file);
        setProofPreview(prepared.previewUrl);
      }
    } catch (err) {
      setSaveError(err.message || 'Could not process the selected image (try JPG, PNG, or HEIC).');
    } finally {
      setProofConverting(false);
    }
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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/reports/${deleteTarget.id}`);
      const deletedId = deleteTarget.id;
      setReports((prev) => prev.filter((r) => r.id !== deletedId));
      if (activeReport?.id === deletedId) setActiveReport(null);
      if (compareReport?.id === deletedId) setCompareReport(null);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err.response?.data?.error || 'Failed to delete complaint.');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadBackup = async () => {
    setBackupBusy(true);
    setBackupBanner(null);
    try {
      const res = await api.get('/backup', { responseType: 'blob' });
      const dateStamp = new Date().toISOString().slice(0, 10);
      const url = URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `civicclean-backup-${dateStamp}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setBackupBanner({
        type: 'success',
        text: `Downloaded backup snapshot (civicclean-backup-${dateStamp}.json). Keep this file safe before redeploying.`,
      });
    } catch (err) {
      setBackupBanner({
        type: 'error',
        text: err.response?.data?.error || 'Failed to download backup.',
      });
    } finally {
      setBackupBusy(false);
    }
  };

  const handleRestoreFile = async (file) => {
    if (!file) return;
    setBackupBusy(true);
    setBackupBanner(null);
    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const res = await api.post('/backup/restore', parsed);
      const r = res.data.restored;
      setActiveReport(null);
      setCompareReport(null);
      await loadReports();
      setBackupBanner({
        type: 'success',
        text: `Backup restored: ${r.users} users, ${r.complaints} complaints, ${r.contactMessages} messages, and ${r.uploads} uploaded photos.`,
      });
    } catch (err) {
      setBackupBanner({
        type: 'error',
        text:
          err.response?.data?.error ||
          err.message ||
          'Could not restore backup. Make sure you selected a valid CivicClean .json backup file.',
      });
    } finally {
      setBackupBusy(false);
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

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
            {WORKSPACE_TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setWorkspaceTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  workspaceTab === id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadReports}
            className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-md active:scale-[0.98]"
          >
            <RefreshCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-90" />
            Sync Reports
          </button>

          <input
            ref={restoreInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              handleRestoreFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            disabled={backupBusy}
            onClick={handleDownloadBackup}
            title="Download all users, complaints, messages, and uploaded photos as JSON"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-600 hover:bg-sky-600 hover:text-white hover:shadow-md active:scale-[0.98] disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            Download Backup
          </button>

          <button
            type="button"
            disabled={backupBusy}
            onClick={() => restoreInputRef.current?.click()}
            title="Restore database & photos from a downloaded backup JSON file"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500 hover:bg-amber-500 hover:text-white hover:shadow-md active:scale-[0.98] disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Backup
          </button>
        </div>
      </div>

      {backupBanner && (
        <div
          className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
            backupBanner.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {backupBanner.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            {backupBanner.text}
          </span>
          <button
            type="button"
            onClick={() => setBackupBanner(null)}
            className="font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Stats Cards (click to filter queue) */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setStatusFilter('All')}
          className={`rounded-2xl border bg-white p-5 text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md active:scale-[0.99] ${
            statusFilter === 'All' ? 'border-slate-400 ring-2 ring-slate-200' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Reports
            </span>
            <MapPin className="h-4 w-4 text-slate-400" />
          </div>
          <p className="font-display mt-2 text-3xl font-extrabold text-slate-900">{stats.total}</p>
          <p className="mt-1 text-xs text-slate-500">Resolution rate: {stats.rate}%</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('Pending')}
          className={`rounded-2xl border bg-rose-50/40 p-5 text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:bg-rose-50/70 hover:shadow-md active:scale-[0.99] ${
            statusFilter === 'Pending'
              ? 'border-rose-400 ring-2 ring-rose-200'
              : 'border-rose-200/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-700">
              Pending Pickup
            </span>
            <Clock className="h-4 w-4 text-rose-500" />
          </div>
          <p className="font-display mt-2 text-3xl font-extrabold text-rose-700">{stats.pending}</p>
          <p className="mt-1 text-xs text-rose-600">Awaiting crew assignment</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('In Progress')}
          className={`rounded-2xl border bg-amber-50/40 p-5 text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:bg-amber-50/70 hover:shadow-md active:scale-[0.99] ${
            statusFilter === 'In Progress'
              ? 'border-amber-400 ring-2 ring-amber-200'
              : 'border-amber-200/80'
          }`}
        >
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
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('Resolved')}
          className={`rounded-2xl border bg-emerald-50/40 p-5 text-left shadow-xs transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-50/70 hover:shadow-md active:scale-[0.99] ${
            statusFilter === 'Resolved'
              ? 'border-emerald-400 ring-2 ring-emerald-200'
              : 'border-emerald-200/80'
          }`}
        >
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
        </button>
      </div>

      {/* Interactive Map + Selected Complaint Inspector */}
      {workspaceTab !== 'queue' && (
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
                heightClass={workspaceTab === 'map' ? 'h-[540px]' : 'h-[400px]'}
              />
            </div>
          </div>

          {/* Complaint Update Panel */}
          {activeReport && (
            <div className="animate-fade-slide-up lg:col-span-5">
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
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {['Pending', 'In Progress', 'Resolved'].map((st) => {
                        const style = STATUS_TAB_STYLES[st];
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setEditStatus(st)}
                            className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition-all duration-200 active:scale-95 ${
                              editStatus === st ? style.active : style.idle
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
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
                  <input
                    ref={proofCameraInputRef}
                    type="file"
                    accept="image/*,.heic,.heif"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      handleProofChange(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  <input
                    ref={proofGalleryInputRef}
                    type="file"
                    accept="image/*,.heic,.heif"
                    className="hidden"
                    onChange={(e) => {
                      handleProofChange(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />

                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => proofCameraInputRef.current?.click()}
                      className="group flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/60 px-3 py-2.5 text-xs font-bold text-emerald-900 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-100/70 hover:shadow-xs active:scale-[0.98]"
                    >
                      <Camera className="h-4 w-4 text-emerald-700 transition-transform duration-200 group-hover:scale-110" />
                      <span>Open Camera</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => proofGalleryInputRef.current?.click()}
                      className="group flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-100 hover:shadow-xs active:scale-[0.98]"
                    >
                      <Upload className="h-4 w-4 text-emerald-600 transition-transform duration-200 group-hover:scale-110" />
                      <span>Upload Image</span>
                    </button>
                  </div>

                  {proofConverting ? (
                    <div className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/50 py-3 text-xs font-semibold text-emerald-800">
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                      <span>Converting HEIC photo...</span>
                    </div>
                  ) : proofPreview ? (
                    <div className="relative mt-2 overflow-hidden rounded-xl border border-slate-200">
                      <img
                        src={proofPreview}
                        alt="Cleanup proof preview"
                        className="h-28 w-full object-cover"
                      />
                      {proofFile && (
                        <button
                          type="button"
                          onClick={() => {
                            setProofFile(null);
                            setProofPreview(
                              activeReport.resolvedImageUrl
                                ? resolveAssetUrl(activeReport.resolvedImageUrl)
                                : ''
                            );
                          }}
                          className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-900"
                        >
                          <Trash2 className="h-3 w-3" />
                          Clear
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={saving || proofConverting}
                    className="flex-1 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/20 active:scale-[0.98] disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : proofConverting ? 'Processing Image...' : 'Save Status & Proof'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareReport(activeReport)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-xs active:scale-[0.98]"
                  >
                    <Images className="h-4 w-4" />
                    Compare
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError('');
                      setDeleteTarget(activeReport);
                    }}
                    title="Delete fake or invalid complaint"
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-600 hover:text-white hover:shadow-xs active:scale-[0.98]"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filterable Table */}
      {workspaceTab !== 'map' && (
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Filter className="h-4 w-4 text-emerald-600" />
              All Complaints Queue
            </div>

            <div className="flex flex-wrap gap-1.5 pl-1">
              {STATUS_TABS.map((tab) => {
                const style = STATUS_TAB_STYLES[tab];
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                      statusFilter === tab ? style.active : style.idle
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search address, citizen, #id..."
                className="w-full rounded-xl border border-slate-200 py-1.5 pr-3 pl-9 text-xs outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>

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
                          className="h-11 w-14 shrink-0 rounded-lg border border-slate-200 object-cover transition-transform duration-200 hover:scale-110"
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
                          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-100 active:scale-[0.97]"
                        >
                          Photos
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(report)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-xs active:scale-[0.97]"
                        >
                          Update
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError('');
                            setDeleteTarget(report);
                          }}
                          title="Delete fake complaint"
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-600 hover:bg-rose-600 hover:text-white active:scale-[0.97]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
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
      )}

      <BeforeAfterModal report={compareReport} onClose={() => setCompareReport(null)} />

      {/* Delete Fake Complaint Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="animate-scale-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Delete Complaint #{deleteTarget.id}?
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Remove this fake or invalid report permanently ({deleteTarget.wasteType} ·{' '}
                  {deleteTarget.address}). This action cannot be undone.
                </p>
              </div>
            </div>

            {deleteError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-rose-700 hover:shadow-md active:scale-[0.98] disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? 'Deleting...' : 'Delete Complaint'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
