import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Cpu,
  MapPin,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useEcoLoop } from '../context/EcoLoopContext';
import { ASSET_IMAGES } from '../data/seedData';
import {
  AIClassificationResult,
  MapCoordinate,
  PlasticReport,
  WasteCategory,
} from '../types/ecoloop';
import { classifyWasteWithGemini, runSimulatedClassifier } from '../utils/aiClassifier';
import { CityMapPicker } from './CityMapPicker';
import { SafeImage, StatusText } from './StatusIndicator';

const CATEGORIES: { id: WasteCategory; label: string; polymerHint: string }[] = [
  { id: 'bottles', label: 'Bottles (PET)', polymerHint: 'PET #1' },
  { id: 'plastic bags', label: 'Plastic Bags & Film', polymerHint: 'LDPE #4' },
  { id: 'packaging', label: 'Food & Retail Packaging', polymerHint: 'HDPE / PP' },
  { id: 'mixed plastic', label: 'Mixed Plastic Waste', polymerHint: 'Multi-Resin' },
];

const LOCATION_PRESETS: { label: string; coords: MapCoordinate }[] = [
  {
    label: 'Cedarwood Park South Trailhead',
    coords: { x: 24, y: 62, zone: 'Greenbelt District' },
  },
  {
    label: 'Central Transit North Plaza',
    coords: { x: 56, y: 48, zone: 'Central Transit Hub' },
  },
  {
    label: 'Harbor Pier 2 Storm Drain',
    coords: { x: 78, y: 22, zone: 'Harbor & Waterfront' },
  },
];

export const ReportPlasticModule: React.FC = () => {
  const {
    reports,
    submitReport,
    findNearbyDuplicate,
    setActiveModule,
    pushToast,
  } = useEcoLoop();

  const [imageUrl, setImageUrl] = useState<string>(ASSET_IMAGES.wasteBottles);
  const [locationName, setLocationName] = useState<string>('Cedarwood Park South Trailhead');
  const [coordinates, setCoordinates] = useState<MapCoordinate>({
    x: 24,
    y: 62,
    zone: 'Greenbelt District',
  });
  const [category, setCategory] = useState<WasteCategory>('bottles');
  const [estimatedKg, setEstimatedKg] = useState<string>('12.0');
  const [description, setDescription] = useState<string>(
    'Discarded beverage bottles and packaging gathered near pedestrian path.'
  );

  const [aiStatus, setAiStatus] = useState<'idle' | 'analyzing' | 'done' | 'error'>('idle');
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AIClassificationResult | null>(null);

  const [submittedReport, setSubmittedReport] = useState<PlasticReport | null>(null);
  const [trackingLookupId, setTrackingLookupId] = useState<string>('');

  const duplicateWarning = useMemo(() => {
    return findNearbyDuplicate(locationName, coordinates);
  }, [locationName, coordinates, findNearbyDuplicate]);

  const parsedKg = Math.max(0.5, Number.parseFloat(estimatedKg) || 0);
  const estimatedTokens = Math.round(parsedKg * 10) + (parsedKg >= 10 ? 25 : 0);
  const co2SavedKg = Number((parsedKg * 2.1).toFixed(1));

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setAiResult(null);
        setAiStatus('idle');
        setAiError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunAIClassification = async () => {
    setAiStatus('analyzing');
    setAiError(null);
    const response = await classifyWasteWithGemini(imageUrl, locationName);
    if (response.ok) {
      setAiResult(response.result);
      setCategory(response.result.category);
      setEstimatedKg(String(response.result.estimatedKg));
      setAiStatus('done');
      pushToast(
        'Gemini Vision Classification Complete',
        `Detected ${response.result.category} (${response.result.polymerType}) · ~${response.result.estimatedKg} kg.`
      );
    } else {
      setAiStatus('error');
      setAiError(response.message);
    }
  };

  const handleRunSimulatedClassification = () => {
    const sim = runSimulatedClassifier(imageUrl, category, locationName);
    setAiResult(sim);
    setCategory(sim.category);
    setEstimatedKg(String(sim.estimatedKg));
    setAiStatus('done');
    setAiError(null);
    pushToast(
      'Simulated Prototype Classifier Applied',
      `Estimated ${sim.category} (${sim.polymerType}) · ~${sim.estimatedKg} kg.`,
      'info'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName.trim() || parsedKg <= 0) return;

    const created = submitReport({
      imageUrl,
      locationName: locationName.trim(),
      coordinates,
      category,
      estimatedKg: parsedKg,
      description: description.trim() || 'Citizen reported public plastic accumulation.',
      aiClassification: aiResult ?? undefined,
    });
    setSubmittedReport(created);
    setTrackingLookupId(created.id);
  };

  const trackedReport = useMemo(() => {
    const query = trackingLookupId.trim().toUpperCase();
    if (!query) return reports[0] ?? null;
    return reports.find((r) => r.id.toUpperCase() === query) ?? null;
  }, [reports, trackingLookupId]);

  return (
    <div className="space-y-6">
      {/* Submission Success Banner */}
      {submittedReport && (
        <div className="bg-[#ECFDF3] border border-[#BBF7D0] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-[#0D281E]">
                Report <span className="font-mono">{submittedReport.id}</span> Submitted — Status: Pending Verification
              </div>
              <p className="text-xs text-[#2D523F] mt-1">
                Location pinned on the collection map ({submittedReport.coordinates.zone}) and queued in the Administrator verification console.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveModule('tracking')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <span>Track Collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setSubmittedReport(null)}
              className="px-3 py-2 rounded-lg border border-[#BBF7D0] bg-white text-xs font-medium text-[#166534] hover:bg-[#F0FDF4]"
            >
              Report Another
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Report Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-xl border border-[#E1EAE5] p-6 space-y-6"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F241B]">
              Report Public Plastic Waste
            </h2>
            <p className="text-xs text-[#526B5E] mt-1">
              Upload photo evidence, drop a map pin, and let EcoLoop AI classify the polymer stream for rapid collection.
            </p>
          </div>

          {/* 1. Waste Photograph + AI Classifier */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-[#153024]">
                1. Plastic Waste Photograph
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl(ASSET_IMAGES.wasteBottles);
                    setAiResult(null);
                    setAiStatus('idle');
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                    imageUrl === ASSET_IMAGES.wasteBottles
                      ? 'bg-[#0D281E] text-white border-[#0D281E]'
                      : 'bg-white text-[#4C6659] border-[#D7E4DD] hover:bg-[#F3F8F5]'
                  }`}
                >
                  Sample: Bottles
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl(ASSET_IMAGES.wastePackaging);
                    setAiResult(null);
                    setAiStatus('idle');
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                    imageUrl === ASSET_IMAGES.wastePackaging
                      ? 'bg-[#0D281E] text-white border-[#0D281E]'
                      : 'bg-white text-[#4C6659] border-[#D7E4DD] hover:bg-[#F3F8F5]'
                  }`}
                >
                  Sample: Packaging
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
              <div className="sm:col-span-5 relative rounded-xl overflow-hidden border border-[#D7E4DD] bg-[#F3F8F5] min-h-[160px]">
                <SafeImage
                  src={imageUrl}
                  alt="Uploaded plastic waste preview"
                  className="w-full h-44 object-cover"
                />
              </div>

              <div className="sm:col-span-7 flex flex-col justify-between gap-3 p-4 rounded-xl bg-[#F7FAF8] border border-[#E1EAE5]">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#0F241B]">
                    Upload Photo &amp; Run AI Polymer Classifier
                  </div>
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D7E4DD] bg-white hover:bg-[#F3F8F5] text-xs font-medium text-[#153024] cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>Choose Image File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={aiStatus === 'analyzing'}
                      onClick={handleRunAIClassification}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0D281E] hover:bg-[#163D2E] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#4ADE80]" />
                      <span>
                        {aiStatus === 'analyzing' ? 'Analyzing with Gemini...' : 'Classify with Gemini AI'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRunSimulatedClassification}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D7E4DD] bg-white hover:bg-[#F3F8F5] text-xs font-medium text-[#2A4236] transition-colors"
                    >
                      <Cpu className="w-3.5 h-3.5 text-[#526B5E]" />
                      <span>Simulate AI</span>
                    </button>
                  </div>

                  {aiStatus === 'error' && aiError && (
                    <div className="text-[11px] text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg p-2.5">
                      <div>Live Gemini AI unavailable: {aiError}</div>
                      <div className="mt-1 font-medium">
                        Click &ldquo;Simulate AI&rdquo; above to preview prototype classification results.
                      </div>
                    </div>
                  )}

                  {aiResult && (
                    <div className="text-xs bg-white border border-[#D4E6DC] rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#15803D]">
                          {aiResult.source === 'gemini-live'
                            ? 'Live Gemini AI Prediction'
                            : 'Simulated Prototype Analysis'}
                        </span>
                        <span className="font-mono text-[11px] text-[#526B5E] tabular-nums">
                          {Math.round(aiResult.confidence * 100)}% conf · {aiResult.polymerType}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#355244] leading-relaxed">
                        {aiResult.summary}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Location & Duplicate Check */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="report-location" className="text-xs font-semibold text-[#153024]">
                2. Street Location &amp; Map Coordinates
              </label>
              <div className="flex flex-wrap gap-1.5">
                {LOCATION_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setLocationName(preset.label);
                      setCoordinates(preset.coords);
                    }}
                    className="px-2 py-1 rounded text-[11px] bg-[#F3F8F5] hover:bg-[#E4EFE9] text-[#2A4236] transition-colors"
                  >
                    {preset.coords.zone}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <MapPin className="w-4 h-4 text-[#15803D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="report-location"
                type="text"
                required
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Enter street address, landmark, or park entrance..."
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#D7E4DD] text-sm text-[#0F241B] focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>

            {duplicateWarning && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#D97706]" />
                <div>
                  <span className="font-semibold">Potential Duplicate Detected Nearby:</span> Active report{' '}
                  <span className="font-mono font-semibold">{duplicateWarning.id}</span> at{' '}
                  <span className="font-medium">{duplicateWarning.locationName}</span> is currently{' '}
                  <strong>{duplicateWarning.status}</strong>. You may still submit if this is a separate pile.
                </div>
              </div>
            )}

            <CityMapPicker
              mode="picker"
              selectedCoords={coordinates}
              onPickCoords={(c) => setCoordinates(c)}
              reports={reports}
            />
          </div>

          {/* 3. Waste Category & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#153024]">3. Waste Category</label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((cat) => {
                  const selected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`p-2.5 rounded-lg border text-left transition-colors ${
                        selected
                          ? 'bg-[#ECFDF3] border-[#15803D] text-[#0D281E]'
                          : 'bg-white border-[#D7E4DD] text-[#4C6659] hover:bg-[#F7FAF8]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{cat.label}</div>
                      <div className="text-[11px] opacity-75 mt-0.5">{cat.polymerHint}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="estimated-kg" className="text-xs font-semibold text-[#153024]">
                4. Estimated Plastic Quantity (kg)
              </label>
              <input
                id="estimated-kg"
                type="number"
                step="0.5"
                min="0.5"
                max="500"
                required
                value={estimatedKg}
                onChange={(e) => setEstimatedKg(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#D7E4DD] font-mono text-sm tabular-nums text-[#0F241B] focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
              <div className="p-3 rounded-lg bg-[#F2F7F4] border border-[#DCE8E1] text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#4C6659]">Projected EcoTokens (upon verification):</span>
                  <span className="font-mono font-semibold text-[#15803D] tabular-nums">
                    +{estimatedTokens} pts
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4C6659]">Estimated CO2e avoided:</span>
                  <span className="font-mono font-medium text-[#0F241B] tabular-nums">
                    {co2SavedKg} kg
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 5. Description */}
          <div className="space-y-2">
            <label htmlFor="report-desc" className="text-xs font-semibold text-[#153024]">
              5. Additional Notes for Collection Crew
            </label>
            <textarea
              id="report-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Access instructions, proximity to storm drains, or bag count..."
              className="w-full px-3 py-2.5 rounded-lg border border-[#D7E4DD] text-sm text-[#0F241B] focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors"
            >
              <Camera className="w-4 h-4" />
              <span>Submit Waste Report</span>
            </button>
          </div>
        </form>

        {/* Right Column: Live Report Status Tracker */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-[#E1EAE5] p-6 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F241B]">
                Track Submitted Report Status
              </h3>
              <p className="text-xs text-[#526B5E] mt-0.5">
                Enter any Report ID to inspect real-time verification and pickup progress.
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={trackingLookupId}
                onChange={(e) => setTrackingLookupId(e.target.value)}
                placeholder="e.g. ECO-2026-1045"
                className="flex-1 px-3 py-2 rounded-lg border border-[#D7E4DD] font-mono text-xs uppercase text-[#0F241B] focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
              <button
                type="button"
                onClick={() => setActiveModule('tracking')}
                className="px-3.5 py-2 rounded-lg bg-[#0D281E] text-white text-xs font-medium hover:bg-[#163D2E] whitespace-nowrap"
              >
                Open Full Map
              </button>
            </div>

            {trackedReport ? (
              <div className="pt-2 border-t border-[#EDF2EF] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#0F241B]">
                    {trackedReport.id}
                  </span>
                  <StatusText status={trackedReport.status} />
                </div>
                <div className="text-sm font-medium text-[#153024]">
                  {trackedReport.locationName}
                </div>
                <div className="text-xs text-[#526B5E] flex flex-wrap gap-2">
                  <span className="capitalize">{trackedReport.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{trackedReport.estimatedKg} kg est.</span>
                  {trackedReport.actualWeightKg && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#15803D] font-semibold tabular-nums">
                        {trackedReport.actualWeightKg} kg verified
                      </span>
                    </>
                  )}
                </div>
                {trackedReport.assignedCollectorName && (
                  <div className="text-xs text-[#355244] bg-[#F3F8F5] rounded-lg px-3 py-2">
                    Assigned Collector: <strong>{trackedReport.assignedCollectorName}</strong>
                    {trackedReport.scheduledPickupTime && (
                      <span> · Pickup: {trackedReport.scheduledPickupTime}</span>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-[#526B5E]">
                No report matched ID &ldquo;{trackingLookupId}&rdquo;.
              </div>
            )}
          </div>

          {/* Quick How Rewards Work Card */}
          <div className="bg-[#0D281E] text-white rounded-xl p-6 space-y-3">
            <h3 className="font-display text-base font-semibold">
              Verified Weight Reward Rules
            </h3>
            <div className="space-y-2.5 text-xs text-[#C6DED2]">
              <div className="flex justify-between py-2 border-b border-white/10">
                <span>Standard Verified Recovery</span>
                <span className="font-mono font-semibold text-[#86EFAC] tabular-nums">
                  10 EcoTokens / kg
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/10">
                <span>Community Cleanup Bonus (&ge;10 kg)</span>
                <span className="font-mono font-semibold text-[#86EFAC] tabular-nums">
                  +25 EcoTokens
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span>Reward Basis</span>
                <span className="text-white font-medium">Actual Confirmed Scale Weight</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
