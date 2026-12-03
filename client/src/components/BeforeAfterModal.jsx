import { useEffect, useState } from 'react';
import { Columns2, SlidersHorizontal, X } from 'lucide-react';
import { resolveAssetUrl } from '../api/client';
import StatusBadge from './StatusBadge';

export default function BeforeAfterModal({ report, onClose }) {
  const [viewMode, setViewMode] = useState('side');
  const [sliderPos, setSliderPos] = useState(50);

  useEffect(() => {
    if (!report) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [report, onClose]);

  if (!report) return null;

  const beforeSrc = resolveAssetUrl(report.imageUrl);
  const afterSrc = report.resolvedImageUrl ? resolveAssetUrl(report.resolvedImageUrl) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-scale-in max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Complaint #{report.id} — {report.wasteType}
              </h3>
              <StatusBadge status={report.status} />
            </div>
            <p className="mt-1 text-xs text-slate-500">{report.address}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {afterSrc && (
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setViewMode('side')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  viewMode === 'side'
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                    : 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-emerald-50 hover:text-emerald-700 active:bg-emerald-600 active:text-white'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                Side by Side
              </button>
              <button
                type="button"
                onClick={() => setViewMode('slider')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  viewMode === 'slider'
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                    : 'bg-slate-100 text-slate-700 hover:-translate-y-0.5 hover:bg-emerald-50 hover:text-emerald-700 active:bg-emerald-600 active:text-white'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Compare Slider
              </button>
            </div>
          )}

          {!afterSrc || viewMode === 'side' ? (
            <div className={`grid gap-4 ${afterSrc ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
              <div className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-rose-200 hover:shadow-md">
                <div className="border-b border-slate-200 bg-rose-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                  Before (Citizen Report)
                </div>
                <div className="overflow-hidden">
                  <img
                    src={beforeSrc}
                    alt="Before cleanup"
                    className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-64"
                  />
                </div>
              </div>

              {afterSrc ? (
                <div className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-emerald-200 hover:shadow-md">
                  <div className="border-b border-slate-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                    After (Cleanup Proof)
                  </div>
                  <div className="overflow-hidden">
                    <img
                      src={afterSrc}
                      alt="After cleanup"
                      className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-64"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
                  Cleanup proof photo will appear here once the municipal team marks this report as Resolved.
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="relative h-72 w-full overflow-hidden rounded-xl border border-slate-200 select-none">
                <img
                  src={afterSrc}
                  alt="After cleanup"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                >
                  <img
                    src={beforeSrc}
                    alt="Before cleanup"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div
                  className="absolute inset-y-0 w-0.5 bg-white shadow-md"
                  style={{ left: `${sliderPos}%` }}
                />
                <span className="absolute top-3 left-3 rounded-full bg-rose-600/90 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  BEFORE
                </span>
                <span className="absolute top-3 right-3 rounded-full bg-emerald-600/90 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  AFTER
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          )}

          <div className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
            <p className="font-medium text-slate-900">Citizen Description</p>
            <p className="mt-1 text-slate-600">{report.description}</p>
            {report.adminNotes && (
              <div className="mt-3 border-t border-slate-200 pt-2.5">
                <p className="font-medium text-emerald-800">Municipal Crew Remarks</p>
                <p className="mt-0.5 text-slate-600">{report.adminNotes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
