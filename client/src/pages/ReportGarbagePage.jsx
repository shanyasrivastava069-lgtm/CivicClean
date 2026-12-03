import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Crosshair,
  Loader2,
  MapPin,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../api/client';
import WasteMap from '../components/WasteMap';
import { prepareUploadImage } from '../utils/imageUpload';
import { WASTE_TAB_STYLES, WASTE_TYPES } from '../utils/tabStyles';

export default function ReportGarbagePage() {
  const navigate = useNavigate();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoConverting, setPhotoConverting] = useState(false);
  const [wasteType, setWasteType] = useState(WASTE_TYPES[0]);
  const [description, setDescription] = useState('');
  const [coords, setCoords] = useState({ latitude: 12.9716, longitude: 77.5946 });
  const [gpsTagged, setGpsTagged] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFileSelected = async (file) => {
    if (!file) return;
    setError('');
    setPhotoConverting(true);
    try {
      const prepared = await prepareUploadImage(file);
      if (prepared) {
        setPhotoFile(prepared.file);
        setPhotoPreview(prepared.previewUrl);
      }
    } catch (err) {
      setError(err.message || 'Please select a valid image file (JPG, PNG, WEBP, or HEIC).');
    } finally {
      setPhotoConverting(false);
    }
  };

  const reverseLookupAddress = async (lat, lng) => {
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
      );
      if (resp.ok) {
        const data = await resp.json();
        if (data?.display_name) {
          const shortAddr = data.display_name.split(',').slice(0, 3).join(', ');
          setAddress(shortAddr);
        }
      }
    } catch {
      // Optional enrichment; user can still type landmark/address manually
    }
  };

  const detectGpsLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser. Click the map to drop a pin.');
      return;
    }

    setError('');
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ latitude: lat, longitude: lng });
        setGpsTagged(true);
        setGpsLoading(false);
        await reverseLookupAddress(lat, lng);
      },
      (geoErr) => {
        setGpsLoading(false);
        setError(
          geoErr.code === 1
            ? 'Location permission denied. You can click anywhere on the map below to set the pin.'
            : 'Unable to lock GPS signal. Click the map below to pick the exact spot.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleMapPick = (lat, lng) => {
    setCoords({ latitude: lat, longitude: lng });
    setGpsTagged(true);
    if (!address.trim()) {
      reverseLookupAddress(lat, lng);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!photoFile) {
      setError('Please capture or upload a photo of the waste site.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Please provide a brief description (at least 5 characters).');
      return;
    }

    const formData = new FormData();
    formData.append('image', photoFile);
    formData.append('wasteType', wasteType);
    formData.append('description', description.trim());
    formData.append('latitude', String(coords.latitude));
    formData.append('longitude', String(coords.longitude));
    formData.append(
      'address',
      address.trim() || `Pinned Location (${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)})`
    );

    setSubmitting(true);
    try {
      await api.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate('/my-complaints', { state: { created: true } });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Report Garbage Spot
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Capture a photo, tag your GPS coordinates, and alert municipal crews immediately.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Photo + Waste Details */}
        <div className="space-y-6 lg:col-span-6">
          {/* Camera / Upload Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <label className="block text-sm font-bold text-slate-900">
              1. Garbage Photo Evidence
            </label>
            <p className="mt-0.5 text-xs text-slate-500">
              Use your mobile rear camera or upload an existing photo (max 8 MB).
            </p>

            {/* Hidden inputs for camera vs gallery */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*,.heic,.heif"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                handleFileSelected(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*,.heic,.heif"
              className="hidden"
              onChange={(e) => {
                handleFileSelected(e.target.files?.[0]);
                e.target.value = '';
              }}
            />

            {photoConverting ? (
              <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/50 py-10 text-xs font-semibold text-emerald-800">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                Converting HEIC photo for preview &amp; upload...
              </div>
            ) : photoPreview ? (
              <div className="relative mt-4 overflow-hidden rounded-xl border border-slate-200">
                <img
                  src={photoPreview}
                  alt="Waste preview"
                  className="h-60 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoFile(null);
                    setPhotoPreview('');
                  }}
                  className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="group flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 px-4 py-7 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-100/70 hover:shadow-md active:scale-[0.98]"
                >
                  <Camera className="h-6 w-6 text-emerald-700 transition-transform duration-200 group-hover:scale-110" />
                  <span className="text-xs font-bold text-emerald-900">Open Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="group flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-400 hover:bg-slate-100 hover:shadow-md active:scale-[0.98]"
                >
                  <Upload className="h-6 w-6 text-slate-600 transition-transform duration-200 group-hover:scale-110" />
                  <span className="text-xs font-bold text-slate-800">Upload Image</span>
                </button>
              </div>
            )}
          </div>

          {/* Waste Type & Description */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-900">2. Waste Category</label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {WASTE_TYPES.map((type) => {
                  const style = WASTE_TAB_STYLES[type];
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setWasteType(type)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                        wasteType === type ? style.active : style.idle
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-900">3. Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the pile size, accessibility, or urgency (e.g. overflowing bin blocking school sidewalk)..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>
        </div>

        {/* Right column: GPS + Interactive Leaflet Pin */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label className="block text-sm font-bold text-slate-900">
                  4. Location &amp; GPS Pin
                </label>
                <p className="text-xs text-slate-500">
                  Tap GPS auto-tag or click directly on the map.
                </p>
              </div>
              <button
                type="button"
                onClick={detectGpsLocation}
                disabled={gpsLoading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-md active:scale-[0.98] disabled:opacity-60"
              >
                {gpsLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Crosshair className="h-3.5 w-3.5 text-emerald-400" />
                )}
                {gpsLoading ? 'Locating...' : 'Use My GPS'}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                {gpsTagged ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Location tagged
                  </span>
                ) : (
                  'Default center (click map or Use GPS)'
                )}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
              </span>
            </div>

            <WasteMap
              pickerMode
              pickedCoords={coords}
              onPickLocation={handleMapPick}
              heightClass="h-64"
            />

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Street / Landmark Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g., Near Central Market Gate 2, Ward 14"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || photoConverting}
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/20 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting
                ? 'Submitting Complaint...'
                : photoConverting
                  ? 'Processing Image...'
                  : 'Submit Waste Report'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
