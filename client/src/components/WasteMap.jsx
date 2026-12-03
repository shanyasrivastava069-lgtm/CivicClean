import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { resolveAssetUrl } from '../api/client';
import StatusBadge from './StatusBadge';

const PIN_COLORS = {
  Pending: '#e11d48',
  'In Progress': '#d97706',
  Resolved: '#059669',
};

function createPinIcon(status, selected = false) {
  const color = PIN_COLORS[status] || '#0284c7';
  const scale = selected ? 'scale(1.2)' : 'scale(1)';
  const ring = selected ? 'box-shadow: 0 0 0 4px rgba(15,23,42,0.22);' : '';

  return L.divIcon({
    className: 'custom-waste-pin',
    iconSize: [30, 38],
    iconAnchor: [15, 36],
    popupAnchor: [0, -34],
    html: `
      <div style="transform:${scale}; transition: transform 150ms ease; display:flex; flex-direction:column; align-items:center;">
        <div style="width:26px; height:26px; border-radius:9999px; background:${color}; border:3px solid #ffffff; ${ring} display:flex; align-items:center; justify-content:center;">
          <div style="width:7px; height:7px; border-radius:9999px; background:#ffffff;"></div>
        </div>
        <div style="width:0; height:0; border-left:6px solid transparent; border-right:6px solid transparent; border-top:9px solid ${color}; margin-top:-2px;"></div>
      </div>
    `,
  });
}

function MapViewportSync({ center, reports, selectedId }) {
  const map = useMap();

  useEffect(() => {
    if (selectedId && reports?.length) {
      const target = reports.find((r) => r.id === selectedId);
      if (target) {
        map.flyTo([target.latitude, target.longitude], 15, { duration: 0.5 });
      }
    }
  }, [selectedId, reports, map]);

  useEffect(() => {
    if (center && Array.isArray(center) && center.length === 2) {
      map.flyTo(center, Math.max(map.getZoom(), 15), { duration: 0.5 });
    }
  }, [center, map]);

  return null;
}

function ClickHandler({ onPickLocation }) {
  useMapEvents({
    click(e) {
      if (onPickLocation) {
        onPickLocation(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

export default function WasteMap({
  reports = [],
  center = [12.9716, 77.5946],
  zoom = 13,
  heightClass = 'h-[420px]',
  pickerMode = false,
  pickedCoords = null,
  onPickLocation = null,
  selectedId = null,
  onSelectReport = null,
}) {
  const effectiveCenter =
    pickerMode && pickedCoords
      ? [pickedCoords.latitude, pickedCoords.longitude]
      : reports.length > 0 && !selectedId
        ? [reports[0].latitude, reports[0].longitude]
        : center;

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClass}`}>
      <MapContainer
        center={effectiveCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewportSync
          center={pickerMode && pickedCoords ? [pickedCoords.latitude, pickedCoords.longitude] : null}
          reports={reports}
          selectedId={selectedId}
        />

        {pickerMode && <ClickHandler onPickLocation={onPickLocation} />}

        {pickerMode && pickedCoords && (
          <Marker
            position={[pickedCoords.latitude, pickedCoords.longitude]}
            icon={createPinIcon('Pending', true)}
          >
            <Popup>
              <div className="text-xs font-medium text-slate-700">
                Selected Garbage Location
                <div className="mt-1 font-mono text-[11px] text-slate-500">
                  {pickedCoords.latitude.toFixed(5)}, {pickedCoords.longitude.toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {!pickerMode &&
          reports.map((report) => (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
              icon={createPinIcon(report.status, selectedId === report.id)}
              eventHandlers={{
                click: () => {
                  if (onSelectReport) onSelectReport(report);
                },
              }}
            >
              <Popup minWidth={230} maxWidth={270}>
                <div className="space-y-2 p-0.5">
                  <img
                    src={resolveAssetUrl(report.imageUrl)}
                    alt={report.wasteType}
                    className="h-28 w-full rounded-lg object-cover"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      #{report.id} · {report.wasteType}
                    </span>
                    <StatusBadge status={report.status} />
                  </div>
                  <p className="text-xs text-slate-600">{report.address}</p>
                  {onSelectReport && (
                    <button
                      type="button"
                      onClick={() => onSelectReport(report)}
                      className="w-full rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Manage Complaint
                    </button>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
      </MapContainer>
    </div>
  );
}
