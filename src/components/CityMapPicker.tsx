import React from 'react';
import { MapPin } from 'lucide-react';
import { MapCoordinate, PlasticReport } from '../types/ecoloop';

const CITY_ZONES = [
  { name: 'North Sector', x: 10, y: 10, w: 38, h: 34 },
  { name: 'Harbor & Waterfront', x: 52, y: 10, w: 38, h: 28 },
  { name: 'Greenbelt District', x: 10, y: 48, w: 34, h: 42 },
  { name: 'Central Transit Hub', x: 48, y: 42, w: 22, h: 24 },
  { name: 'Riverside Promenade', x: 72, y: 42, w: 18, h: 48 },
];

export function resolveZoneFromCoords(x: number, y: number): string {
  const found = CITY_ZONES.find(
    (z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h
  );
  if (found) return found.name;
  if (x < 45) return 'West Corridor';
  return 'Metro Central';
}

export const CityMapPicker: React.FC<{
  mode: 'picker' | 'viewer';
  selectedCoords?: MapCoordinate;
  onPickCoords?: (coords: MapCoordinate) => void;
  reports?: PlasticReport[];
  selectedReportId?: string;
  onSelectReport?: (reportId: string) => void;
}> = ({
  mode,
  selectedCoords,
  onPickCoords,
  reports = [],
  selectedReportId,
  onSelectReport,
}) => {
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== 'picker' || !onPickCoords) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(6, Math.min(94, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    onPickCoords({
      x,
      y,
      zone: resolveZoneFromCoords(x, y),
    });
  };

  return (
    <div className="space-y-2">
      <div
        onClick={handleCanvasClick}
        className={`relative w-full h-[280px] sm:h-[320px] rounded-xl border border-[#D4E2DA] bg-[#EDF4F0] overflow-hidden select-none ${
          mode === 'picker' ? 'cursor-crosshair' : ''
        }`}
      >
        {/* Architectural Urban Grid SVG */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {/* Park & Water accents */}
          <rect x="0" y="0" width="100" height="100" fill="#EDF4F0" />
          <path d="M 74 0 Q 82 48 92 100 L 100 100 L 100 0 Z" fill="#DCECEF" />
          <rect x="14" y="52" width="24" height="30" rx="2" fill="#DCEAD9" />
          {/* Street grid */}
          {[15, 30, 45, 60, 75, 90].map((v) => (
            <line
              key={`v-${v}`}
              x1={v}
              y1="0"
              x2={v}
              y2="100"
              stroke="#FFFFFF"
              strokeWidth="0.7"
            />
          ))}
          {[18, 36, 54, 72, 88].map((h) => (
            <line
              key={`h-${h}`}
              x1="0"
              y1={h}
              x2="100"
              y2={h}
              stroke="#FFFFFF"
              strokeWidth="0.7"
            />
          ))}
          {/* Major avenues */}
          <line x1="0" y1="42" x2="100" y2="42" stroke="#FFFFFF" strokeWidth="1.4" />
          <line x1="48" y1="0" x2="48" y2="100" stroke="#FFFFFF" strokeWidth="1.4" />
        </svg>

        {/* Zone Labels */}
        {CITY_ZONES.map((z) => (
          <div
            key={z.name}
            style={{ left: `${z.x + 1}%`, top: `${z.y + 1}%` }}
            className="absolute text-[10px] font-medium text-[#547364] pointer-events-none"
          >
            {z.name}
          </div>
        ))}

        {/* Existing Report Markers */}
        {reports.map((report) => {
          const isSelected = report.id === selectedReportId;
          const isCompleted = report.status === 'Completed';
          const isUrgent = report.priority === 'Urgent' && !isCompleted;
          return (
            <button
              key={report.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectReport?.(report.id);
              }}
              style={{
                left: `${report.coordinates.x}%`,
                top: `${report.coordinates.y}%`,
              }}
              title={`${report.id}: ${report.locationName} (${report.status})`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                isSelected ? 'scale-125 z-20' : 'hover:scale-110 z-10'
              }`}
            >
              <span
                className={`flex items-center justify-center w-7 h-7 rounded-full border-2 border-white shadow-sm ${
                  isCompleted
                    ? 'bg-[#15803D] text-white'
                    : isUrgent
                      ? 'bg-[#DC2626] text-white'
                      : 'bg-[#D97706] text-white'
                } ${isSelected ? 'ring-2 ring-[#0D281E]' : ''}`}
              >
                <MapPin className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}

        {/* Selected Picker Pin */}
        {mode === 'picker' && selectedCoords && (
          <div
            style={{
              left: `${selectedCoords.x}%`,
              top: `${selectedCoords.y}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-full z-20 pointer-events-none"
          >
            <div className="bg-[#0D281E] text-white text-[10px] font-mono px-2 py-0.5 rounded mb-1 whitespace-nowrap shadow">
              Selected Pin ({selectedCoords.zone})
            </div>
            <div className="w-6 h-6 mx-auto rounded-full bg-[#15803D] border-2 border-white shadow-md flex items-center justify-center text-white">
              <MapPin className="w-3.5 h-3.5" />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#526B5E]">
        <span>
          {mode === 'picker'
            ? 'Click anywhere on the city grid to drop a pickup pin.'
            : 'Click any marker to inspect report details and dispatch status.'}
        </span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
            Urgent Active
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
            Active Pickup
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
            Completed
          </span>
        </div>
      </div>
    </div>
  );
};
