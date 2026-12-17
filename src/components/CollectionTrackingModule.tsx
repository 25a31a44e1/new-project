import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Scale,
  Search,
  ShieldCheck,
  Truck,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { useEcoLoop } from '../context/EcoLoopContext';
import { ASSET_IMAGES, COLLECTION_STAGES } from '../data/seedData';
import { CollectionStatus } from '../types/ecoloop';
import { CityMapPicker } from './CityMapPicker';
import { PriorityText, SafeImage, StatusText } from './StatusIndicator';

export const CollectionTrackingModule: React.FC = () => {
  const {
    role,
    setRole,
    currentUser,
    reports,
    users,
    updateReportStatus,
    verifyAndIssueRewards,
    toggleUserActive,
  } = useEcoLoop();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [selectedReportId, setSelectedReportId] = useState<string>(reports[0]?.id ?? '');
  const [collectorChoice, setCollectorChoice] = useState<string>('usr-collector-1');
  const [pickupSlot, setPickupSlot] = useState<string>('2026-12-17 16:00');
  const [actualWeightInput, setActualWeightInput] = useState<string>('');
  const [proofPreview, setProofPreview] = useState<string>(ASSET_IMAGES.wasteBottles);
  const [showUserPanel, setShowUserPanel] = useState(false);

  const collectors = useMemo(
    () => users.filter((u) => u.role === 'collector' && u.active),
    [users]
  );

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (role === 'collector' && r.assignedCollectorId && r.assignedCollectorId !== currentUser.id) {
        // Show assigned to current collector + unassigned verified reports
      }
      if (statusFilter === 'active' && r.status === 'Completed') return false;
      if (statusFilter === 'completed' && r.status !== 'Completed') return false;
      if (!q) return true;
      return (
        r.id.toLowerCase().includes(q) ||
        r.locationName.toLowerCase().includes(q) ||
        r.citizenName.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [reports, searchQuery, statusFilter, role, currentUser.id]);

  const selectedReport = useMemo(() => {
    return (
      reports.find((r) => r.id === selectedReportId) ??
      filteredReports[0] ??
      reports[0] ??
      null
    );
  }, [reports, selectedReportId, filteredReports]);

  const currentStageIndex = selectedReport
    ? COLLECTION_STAGES.indexOf(selectedReport.status)
    : 0;

  const handleProofFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setProofPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Top Role Context Bar & Filters */}
      <div className="bg-white rounded-xl border border-[#E1EAE5] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B8578] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Report ID, location, citizen..."
              className="pl-9 pr-3 py-2 rounded-lg border border-[#D7E4DD] text-xs text-[#0F241B] w-64 focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F2F6F4] rounded-lg">
            {(['all', 'active', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                  statusFilter === tab
                    ? 'bg-white text-[#0F241B] shadow-xs'
                    : 'text-[#526B5E] hover:text-[#0F241B]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role === 'admin' && (
            <button
              onClick={() => setShowUserPanel((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D7E4DD] hover:bg-[#F3F8F5] text-xs font-semibold text-[#153024]"
            >
              <Users className="w-3.5 h-3.5 text-[#15803D]" />
              <span>{showUserPanel ? 'Hide User Directory' : 'Manage Staff & Users'}</span>
            </button>
          )}
          <div className="text-xs text-[#526B5E]">
            Active Mode:{' '}
            <strong className="text-[#0F241B]">
              {role === 'admin'
                ? 'Administrator Dispatch'
                : role === 'collector'
                  ? `Collector (${currentUser.name})`
                  : 'Citizen Tracking'}
            </strong>
          </div>
        </div>
      </div>

      {/* Optional Admin User Management Panel */}
      {role === 'admin' && showUserPanel && (
        <div className="bg-white rounded-xl border border-[#E1EAE5] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F241B]">
                Platform Users &amp; Field Collection Staff
              </h3>
              <p className="text-xs text-[#526B5E]">
                Manage citizen accounts, active collection crews, and zone coverage.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E1EAE5] text-[#526B5E]">
                  <th className="py-2.5 pr-4 font-semibold">Name</th>
                  <th className="py-2.5 pr-4 font-semibold">Role</th>
                  <th className="py-2.5 pr-4 font-semibold">Assigned Zone</th>
                  <th className="py-2.5 pr-4 font-semibold">Joined</th>
                  <th className="py-2.5 text-right font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2EF]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F8FBF9]">
                    <td className="py-2.5 pr-4 font-medium text-[#0F241B]">{u.name}</td>
                    <td className="py-2.5 pr-4 capitalize text-[#355244]">{u.role}</td>
                    <td className="py-2.5 pr-4 text-[#526B5E]">{u.zone}</td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#526B5E]">
                      {u.joinedAt}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => toggleUserActive(u.id)}
                        className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                          u.active
                            ? 'bg-[#ECFDF3] text-[#15803D]'
                            : 'bg-[#F3F4F6] text-[#4B5563]'
                        }`}
                      >
                        {u.active ? 'Active' : 'Paused'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Map + Selected Report Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Map & Queue List */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-xl border border-[#E1EAE5] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#0F241B]">
                Live Collection Geospatial Map
              </h3>
              <span className="font-mono text-xs text-[#526B5E] tabular-nums">
                {reports.filter((r) => r.status !== 'Completed').length} active markers
              </span>
            </div>
            <CityMapPicker
              mode="viewer"
              reports={filteredReports}
              selectedReportId={selectedReport?.id}
              onSelectReport={(id) => setSelectedReportId(id)}
            />
          </div>

          {/* Collection Requests Table */}
          <div className="bg-white rounded-xl border border-[#E1EAE5] p-5">
            <h3 className="font-display text-base font-bold text-[#0F241B] mb-3">
              Plastic Collection Queue ({filteredReports.length})
            </h3>
            <div className="divide-y divide-[#EDF2EF]">
              {filteredReports.map((report) => {
                const isSelected = selectedReport?.id === report.id;
                return (
                  <button
                    key={report.id}
                    onClick={() => {
                      setSelectedReportId(report.id);
                      setActualWeightInput(
                        String(report.actualWeightKg ?? report.estimatedKg)
                      );
                    }}
                    className={`w-full text-left py-3.5 px-3 rounded-lg transition-colors flex items-center gap-3.5 ${
                      isSelected ? 'bg-[#F1F8F4]' : 'hover:bg-[#F9FBFA]'
                    }`}
                  >
                    <SafeImage
                      src={report.imageUrl}
                      alt={report.locationName}
                      className="w-14 h-12 rounded-lg object-cover shrink-0 border border-[#E1EAE5]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#0F241B]">
                          {report.id}
                        </span>
                        <PriorityText priority={report.priority} />
                      </div>
                      <div className="text-sm font-medium text-[#153024] truncate mt-0.5">
                        {report.locationName}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#526B5E] mt-0.5">
                        <span>{report.citizenName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {report.actualWeightKg
                            ? `${report.actualWeightKg} kg confirmed`
                            : `${report.estimatedKg} kg est.`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{new Date(report.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="shrink-0">
                      <StatusText status={report.status} />
                    </div>
                  </button>
                );
              })}

              {filteredReports.length === 0 && (
                <div className="py-10 text-center text-xs text-[#526B5E]">
                  No collection requests match your filter.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Selected Request Details + Workflow & Role Controls */}
        <div className="lg:col-span-5">
          {selectedReport ? (
            <div className="bg-white rounded-xl border border-[#E1EAE5] p-6 space-y-5 sticky top-20">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-xs font-bold text-[#15803D]">
                    {selectedReport.id}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0F241B] mt-0.5">
                    {selectedReport.locationName}
                  </h3>
                  <div className="text-xs text-[#526B5E] mt-1">
                    Reported by {selectedReport.citizenName} ·{' '}
                    {selectedReport.coordinates.zone}
                  </div>
                </div>
                <StatusText status={selectedReport.status} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <SafeImage
                  src={selectedReport.imageUrl}
                  alt="Reported plastic waste"
                  className="w-full h-32 rounded-lg object-cover border border-[#E1EAE5]"
                />
                <div className="p-3 rounded-lg bg-[#F6F9F7] border border-[#E1EAE5] flex flex-col justify-between text-xs">
                  <div>
                    <div className="text-[#526B5E]">Category</div>
                    <div className="font-semibold text-[#0F241B] capitalize">
                      {selectedReport.category}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#526B5E]">Estimated / Actual</div>
                    <div className="font-mono font-bold text-[#0F241B] tabular-nums">
                      {selectedReport.estimatedKg} kg est.
                      {selectedReport.actualWeightKg
                        ? ` / ${selectedReport.actualWeightKg} kg`
                        : ''}
                    </div>
                  </div>
                  <PriorityText priority={selectedReport.priority} />
                </div>
              </div>

              <p className="text-xs text-[#355244] leading-relaxed">
                {selectedReport.description}
              </p>

              {/* 7-Stage Pipeline Progress */}
              <div className="space-y-2 pt-2 border-t border-[#EDF2EF]">
                <div className="text-xs font-semibold text-[#0F241B]">
                  Collection Verification Pipeline
                </div>
                <div className="space-y-1.5">
                  {COLLECTION_STAGES.map((stage, idx) => {
                    const done = idx <= currentStageIndex;
                    const isCurrent = idx === currentStageIndex;
                    return (
                      <div
                        key={stage}
                        className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-md ${
                          isCurrent
                            ? 'bg-[#ECFDF3] text-[#0D281E] font-semibold'
                            : done
                              ? 'text-[#15803D]'
                              : 'text-[#8BA195]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{stage}</span>
                        </div>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Role Action Controls */}
              <div className="pt-4 border-t border-[#E1EAE5] space-y-4">
                {role === 'citizen' && (
                  <div className="p-3.5 rounded-xl bg-[#F5F8F6] border border-[#DCE8E1] text-xs text-[#355244] space-y-2">
                    <div>
                      Viewing in <strong>Citizen Mode</strong>. Switch to{' '}
                      <strong>Administrator</strong> or <strong>Collection Staff</strong> to dispatch crews, weigh waste, and issue EcoTokens.
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setRole('admin')}
                        className="px-3 py-1.5 rounded-lg bg-[#0D281E] text-white font-medium"
                      >
                        Switch to Admin
                      </button>
                      <button
                        onClick={() => setRole('collector')}
                        className="px-3 py-1.5 rounded-lg border border-[#D7E4DD] bg-white font-medium text-[#153024]"
                      >
                        Switch to Collector
                      </button>
                    </div>
                  </div>
                )}

                {role === 'admin' && selectedReport.status !== 'Completed' && (
                  <div className="space-y-3 bg-[#F6FAF8] border border-[#D7E6DE] rounded-xl p-4">
                    <div className="text-xs font-semibold text-[#0D281E] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                      <span>Administrator Dispatch &amp; Weight Approval</span>
                    </div>

                    {selectedReport.status === 'Pending Verification' && (
                      <button
                        onClick={() => updateReportStatus(selectedReport.id, 'Verified')}
                        className="w-full py-2 px-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
                      >
                        Verify Plastic Report
                      </button>
                    )}

                    {(selectedReport.status === 'Verified' ||
                      selectedReport.status === 'Pending Verification') && (
                      <div className="space-y-2 pt-1">
                        <label className="block text-[11px] font-medium text-[#4C6659]">
                          Assign Collection Staff &amp; Schedule Pickup
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={collectorChoice}
                            onChange={(e) => setCollectorChoice(e.target.value)}
                            className="px-2.5 py-2 rounded-lg border border-[#D7E4DD] bg-white text-xs text-[#0F241B]"
                          >
                            {collectors.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={pickupSlot}
                            onChange={(e) => setPickupSlot(e.target.value)}
                            className="px-2.5 py-2 rounded-lg border border-[#D7E4DD] bg-white text-xs font-mono text-[#0F241B]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() =>
                              updateReportStatus(selectedReport.id, 'Collector Assigned', {
                                assignedCollectorId: collectorChoice,
                              })
                            }
                            className="py-2 px-3 rounded-lg border border-[#0D281E] text-[#0D281E] hover:bg-white text-xs font-semibold"
                          >
                            Assign Collector
                          </button>
                          <button
                            onClick={() =>
                              updateReportStatus(selectedReport.id, 'Pickup Scheduled', {
                                assignedCollectorId: collectorChoice,
                                scheduledPickupTime: pickupSlot,
                              })
                            }
                            className="py-2 px-3 rounded-lg bg-[#0D281E] text-white hover:bg-[#163D2E] text-xs font-semibold"
                          >
                            Assign &amp; Schedule
                          </button>
                        </div>
                      </div>
                    )}

                    {(selectedReport.status === 'Collected' ||
                      selectedReport.status === 'Weighed & Confirmed' ||
                      selectedReport.status === 'Pickup Scheduled' ||
                      selectedReport.status === 'Collector Assigned') && (
                      <div className="space-y-2 pt-2 border-t border-[#DCE8E1]">
                        <label className="block text-[11px] font-medium text-[#4C6659]">
                          Confirm Final Scale Weight (kg) &amp; Issue Citizen EcoTokens
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            step="0.1"
                            min="0.5"
                            value={
                              actualWeightInput ||
                              String(selectedReport.actualWeightKg ?? selectedReport.estimatedKg)
                            }
                            onChange={(e) => setActualWeightInput(e.target.value)}
                            className="w-28 px-3 py-2 rounded-lg border border-[#D7E4DD] bg-white font-mono text-xs tabular-nums"
                          />
                          <button
                            onClick={() => {
                              const kg =
                                Number.parseFloat(actualWeightInput) ||
                                selectedReport.actualWeightKg ||
                                selectedReport.estimatedKg;
                              verifyAndIssueRewards(selectedReport.id, kg);
                            }}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
                          >
                            <Coins className="w-3.5 h-3.5" />
                            <span>Approve Weight &amp; Issue Tokens</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {role === 'collector' && selectedReport.status !== 'Completed' && (
                  <div className="space-y-3 bg-[#F6FAF8] border border-[#D7E6DE] rounded-xl p-4">
                    <div className="text-xs font-semibold text-[#0D281E] flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-[#15803D]" />
                      <span>Collection Staff Field Console</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(['Pickup Scheduled', 'Collected'] as CollectionStatus[]).map((st) => (
                        <button
                          key={st}
                          onClick={() => updateReportStatus(selectedReport.id, st)}
                          className="px-3 py-1.5 rounded-lg border border-[#D7E4DD] bg-white hover:bg-[#ECFDF3] text-xs font-semibold text-[#0F241B]"
                        >
                          Mark {st}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#DCE8E1]">
                      <label className="block text-[11px] font-medium text-[#4C6659]">
                        Log Actual Collected Scale Weight (kg) &amp; Proof Photo
                      </label>
                      <div className="flex items-center gap-2">
                        <div className="relative w-32">
                          <Scale className="w-3.5 h-3.5 text-[#526B5E] absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="number"
                            step="0.1"
                            min="0.5"
                            value={
                              actualWeightInput ||
                              String(selectedReport.actualWeightKg ?? selectedReport.estimatedKg)
                            }
                            onChange={(e) => setActualWeightInput(e.target.value)}
                            className="w-full pl-8 pr-2 py-2 rounded-lg border border-[#D7E4DD] bg-white font-mono text-xs tabular-nums"
                          />
                        </div>
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D7E4DD] bg-white hover:bg-[#F3F8F5] text-xs font-medium cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-[#15803D]" />
                          <span>Proof Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleProofFile}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <button
                        onClick={() => {
                          const kg =
                            Number.parseFloat(actualWeightInput) || selectedReport.estimatedKg;
                          updateReportStatus(selectedReport.id, 'Weighed & Confirmed', {
                            actualWeightKg: kg,
                            collectionProofUrl: proofPreview,
                            assignedCollectorId: currentUser.id,
                          });
                        }}
                        className="w-full py-2 px-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors"
                      >
                        Submit Collected Weight &amp; Proof
                      </button>
                    </div>
                  </div>
                )}

                {selectedReport.status === 'Completed' && (
                  <div className="p-3.5 rounded-xl bg-[#ECFDF3] border border-[#BBF7D0] text-xs text-[#166534] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 shrink-0" />
                      <span>
                        Completed &amp; Verified ({selectedReport.actualWeightKg} kg)
                      </span>
                    </div>
                    <span className="font-mono font-bold tabular-nums">
                      +{selectedReport.tokensAwarded ?? 0} EcoTokens
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
