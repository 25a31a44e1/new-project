import React, { useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Coins,
  Factory,
  Leaf,
  MapPin,
  Package,
  ShoppingBag,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useEcoLoop } from '../context/EcoLoopContext';
import {
  HOTSPOT_FORECASTS,
  MONTHLY_RECYCLING_DATA,
  WEEKLY_COLLECTION_DATA,
} from '../data/seedData';
import { SafeImage, StatusText, PriorityText } from './StatusIndicator';

export const DashboardModule: React.FC = () => {
  const {
    dashboardStats,
    reports,
    inventory,
    setActiveModule,
    role,
    walletSummary,
  } = useEcoLoop();
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const totalInventoryKg = inventory.reduce((s, i) => s + i.availableKg, 0);
  const maxWeeklyKg = Math.max(...WEEKLY_COLLECTION_DATA.map((d) => Math.max(d.collectedKg, d.targetKg)));
  const maxMonthlyKg = Math.max(...MONTHLY_RECYCLING_DATA.map((m) => m.collectedKg));

  const circularJourney = [
    {
      step: '01',
      label: 'Citizen Reports',
      metric: `${dashboardStats.reportsSubmitted} logs`,
      module: 'report' as const,
      icon: Camera,
    },
    {
      step: '02',
      label: 'Field Collection',
      metric: `${dashboardStats.activeCollections} active`,
      module: 'tracking' as const,
      icon: Truck,
    },
    {
      step: '03',
      label: 'Weight Verified',
      metric: `${dashboardStats.totalPlasticKg.toLocaleString()} kg`,
      module: 'tracking' as const,
      icon: CheckCircle2,
    },
    {
      step: '04',
      label: 'EcoTokens Issued',
      metric: `${dashboardStats.totalTokensDistributed.toLocaleString()} pts`,
      module: 'rewards' as const,
      icon: Coins,
    },
    {
      step: '05',
      label: 'Studio Recycled',
      metric: `${totalInventoryKg.toFixed(0)} kg ready`,
      module: 'studio' as const,
      icon: Factory,
    },
    {
      step: '06',
      label: 'Products Sold',
      metric: `${dashboardStats.productsSold} units`,
      module: 'marketplace' as const,
      icon: ShoppingBag,
    },
  ];

  const recentReports = reports.slice(0, 4);
  const recentActivity = reports
    .filter((r) => r.status !== 'Pending Verification')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Hero Banner & Circular Journey */}
      <section className="bg-[#0D281E] text-white rounded-2xl p-6 sm:p-8 border border-[#194434]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="text-xs font-medium text-[#86EFAC] tracking-wide">
              Verified Circular Waste Operations · Citywide Recovery Mesh
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white headline-balance">
              Every kilogram reported, weighed, rewarded, and remanufactured into value.
            </h2>
            <p className="text-sm text-[#B9D4C7] leading-relaxed max-w-xl">
              Monitor live plastic recovery from street-level citizen reports through verified collection, EcoToken rewards, and studio manufacturing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveModule('report')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              <span>Report Plastic Waste</span>
            </button>
            <button
              onClick={() => setActiveModule(role === 'collector' ? 'tracking' : 'marketplace')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium border border-white/15 transition-colors whitespace-nowrap"
            >
              <span>{role === 'collector' ? 'Open Staff Queue' : 'Browse Marketplace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* End-to-end 6-node circular flow strip */}
        <div className="mt-7 pt-6 border-t border-white/12 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
          {circularJourney.map((node) => {
            const Icon = node.icon;
            return (
              <button
                key={node.step}
                onClick={() => setActiveModule(node.module)}
                className="text-left p-3 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 transition-colors group"
              >
                <div className="flex items-center justify-between text-xs text-[#8FB3A2] mb-1.5">
                  <span className="font-mono tabular-nums">{node.step}</span>
                  <Icon className="w-3.5 h-3.5 text-[#4ADE80] group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="text-xs font-medium text-[#D8EAE1] truncate">{node.label}</div>
                <div className="text-sm font-bold text-white tabular-nums mt-0.5">{node.metric}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E1EAE5] p-5">
          <div className="text-xs font-medium text-[#526B5E]">Total Plastic Collected</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-bold text-[#0F241B] tabular-nums">
              {dashboardStats.totalPlasticKg.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-[#526B5E]">kg</span>
          </div>
          <div className="mt-2 text-xs text-[#15803D] font-medium tabular-nums">
            +18.4% vs last 30 days
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E1EAE5] p-5">
          <div className="text-xs font-medium text-[#526B5E]">Plastic Reports Submitted</div>
          <div className="mt-2 font-display text-2xl font-bold text-[#0F241B] tabular-nums">
            {dashboardStats.reportsSubmitted}
          </div>
          <div className="mt-2 text-xs text-[#526B5E] tabular-nums">
            {dashboardStats.completedCollections} completed · {dashboardStats.activeCollections} active
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E1EAE5] p-5">
          <div className="text-xs font-medium text-[#526B5E]">Total EcoTokens Distributed</div>
          <div className="mt-2 font-display text-2xl font-bold text-[#0F241B] tabular-nums">
            {dashboardStats.totalTokensDistributed.toLocaleString()}
          </div>
          <div className="mt-2 text-xs text-[#526B5E] tabular-nums">
            Your balance: {walletSummary.availableTokens} pts
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E1EAE5] p-5">
          <div className="text-xs font-medium text-[#526B5E]">Marketplace Inventory &amp; Sales</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#0F241B] tabular-nums">
              {dashboardStats.productsSold}
            </span>
            <span className="text-xs text-[#526B5E]">sold</span>
            <span className="text-[#C3D3CB]">·</span>
            <span className="text-sm font-semibold text-[#15803D] tabular-nums">
              {dashboardStats.productsAvailable} in stock
            </span>
          </div>
          <div className="mt-2 text-xs text-[#526B5E]">
            CO2e avoided: <strong className="text-[#0F241B] tabular-nums">{dashboardStats.co2AvoidedKg.toLocaleString()} kg</strong>
          </div>
        </div>
      </section>

      {/* Analytics Row: Weekly Collection + Monthly Recycling + Eco Impact */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Plastic Collection Graph */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E1EAE5] p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0F241B]">
                Weekly Plastic Collection
              </h3>
              <p className="text-xs text-[#526B5E] mt-0.5">
                Daily verified weight recovered vs operational target (kg)
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#15803D] tabular-nums">
              468 kg / wk
            </span>
          </div>

          <div className="h-48 flex items-end gap-3 pt-4">
            {WEEKLY_COLLECTION_DATA.map((d, idx) => {
              const barPct = Math.round((d.collectedKg / maxWeeklyKg) * 100);
              const targetPct = Math.round((d.targetKg / maxWeeklyKg) * 100);
              const isHovered = hoveredDay === idx;
              return (
                <div
                  key={d.day}
                  onMouseEnter={() => setHoveredDay(idx)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                >
                  {isHovered && (
                    <div className="absolute -top-7 px-2 py-0.5 rounded bg-[#0D281E] text-white text-[11px] font-mono tabular-nums whitespace-nowrap z-10">
                      {d.collectedKg} kg
                    </div>
                  )}
                  <div className="w-full h-36 flex items-end justify-center relative">
                    {/* Target marker line */}
                    <div
                      style={{ bottom: `${targetPct}%` }}
                      className="absolute inset-x-1 border-t border-dashed border-[#9BB5A8] pointer-events-none"
                    />
                    <div
                      style={{ height: `${barPct}%` }}
                      className={`w-full max-w-[32px] rounded-t-md transition-colors duration-150 ${
                        d.collectedKg >= d.targetKg
                          ? 'bg-[#15803D] group-hover:bg-[#166534]'
                          : 'bg-[#86C5A3] group-hover:bg-[#15803D]'
                      }`}
                    />
                  </div>
                  <span className="mt-2 text-xs font-medium text-[#526B5E]">{d.day}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-[#E1EAE5] flex items-center justify-between text-xs text-[#526B5E]">
            <span>Solid bar: Verified weight</span>
            <span>Dashed line: Daily target</span>
          </div>
        </div>

        {/* Monthly Recycling & Remanufacturing Graph */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#E1EAE5] p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0F241B]">
                Monthly Recycling Yield
              </h3>
              <p className="text-xs text-[#526B5E] mt-0.5">
                Collected plastic vs remanufactured goods (kg)
              </p>
            </div>
            <TrendingUp className="w-4 h-4 text-[#15803D] shrink-0" />
          </div>

          <div className="space-y-3">
            {MONTHLY_RECYCLING_DATA.map((row) => {
              const collectedWidth = Math.round((row.collectedKg / maxMonthlyKg) * 100);
              const mfgWidth = Math.round((row.manufacturedKg / maxMonthlyKg) * 100);
              return (
                <div key={row.month} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#2A4236] w-8">{row.month}</span>
                    <span className="font-mono text-[11px] text-[#526B5E] tabular-nums">
                      {row.collectedKg} kg in · {row.manufacturedKg} kg out
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#EFF4F1] rounded-full overflow-hidden relative">
                    <div
                      style={{ width: `${collectedWidth}%` }}
                      className="h-full bg-[#A7D7BD] rounded-full"
                    />
                    <div
                      style={{ width: `${mfgWidth}%` }}
                      className="h-full bg-[#15803D] rounded-full absolute inset-y-0 left-0"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-[#E1EAE5] flex items-center justify-between text-xs text-[#526B5E]">
            <span>Dark green: Remanufactured</span>
            <span className="font-semibold text-[#15803D] tabular-nums">88.5% recovery rate</span>
          </div>
        </div>

        {/* Environmental Impact & Hotspot Forecast */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-[#E1EAE5] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-base font-semibold text-[#0F241B]">
                Environmental Impact
              </h3>
              <Leaf className="w-4 h-4 text-[#15803D]" />
            </div>
            <div className="p-4 rounded-xl bg-[#F2F7F4] border border-[#DCE8E1]">
              <div className="text-xs text-[#4C6659]">Net Carbon Emissions Avoided</div>
              <div className="font-display text-2xl font-bold text-[#0D281E] tabular-nums mt-1">
                {dashboardStats.co2AvoidedKg.toLocaleString()} kg CO2e
              </div>
              <div className="mt-2 h-2 rounded-full bg-[#DCE8E1] overflow-hidden">
                <div className="h-full bg-[#15803D] rounded-full" style={{ width: '78%' }} />
              </div>
              <div className="mt-1.5 text-[11px] text-[#4C6659] tabular-nums">
                78% toward Q4 Municipal Diversion Goal (1,750 kg)
              </div>
            </div>

            <div className="mt-5">
              <div className="text-xs font-semibold text-[#0F241B] mb-2.5">
                AI Future Hotspot Forecasts
              </div>
              <div className="space-y-2.5">
                {HOTSPOT_FORECASTS.map((spot) => (
                  <div
                    key={spot.zone}
                    className="pb-2.5 border-b border-[#EDF2EF] last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#153024] truncate">{spot.zone}</span>
                      <span className="font-mono font-semibold text-[#B45309] tabular-nums shrink-0">
                        ~{spot.predictedKg} kg
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5C786A] mt-0.5 truncate">
                      {spot.window} · {spot.driver}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveModule('tracking')}
            className="mt-4 w-full py-2 px-3 rounded-lg border border-[#D7E4DD] hover:bg-[#F3F8F5] text-xs font-semibold text-[#153024] transition-colors"
          >
            Dispatch Preventive Collection
          </button>
        </div>
      </section>

      {/* Bottom Split: Recent Community Reports & Recent Collection Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#E1EAE5] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0F241B]">
                Recent Community Reports
              </h3>
              <p className="text-xs text-[#526B5E]">Latest citizen plastic waste submissions</p>
            </div>
            <button
              onClick={() => setActiveModule('tracking')}
              className="text-xs font-semibold text-[#15803D] hover:underline whitespace-nowrap"
            >
              View All
            </button>
          </div>

          <div className="divide-y divide-[#EDF2EF]">
            {recentReports.map((report) => (
              <div key={report.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-3.5">
                <SafeImage
                  src={report.imageUrl}
                  alt={report.locationName}
                  className="w-14 h-12 rounded-lg object-cover shrink-0 border border-[#E1EAE5]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0F241B] tabular-nums">
                      {report.id}
                    </span>
                    <PriorityText priority={report.priority} />
                  </div>
                  <div className="text-sm font-medium text-[#163125] truncate mt-0.5">
                    {report.locationName}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#526B5E] mt-0.5">
                    <span>{report.citizenName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{report.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{report.estimatedKg} kg est.</span>
                  </div>
                </div>
                <div className="shrink-0">
                  <StatusText status={report.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E1EAE5] p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0F241B]">
                Recent Collection &amp; Verification Activity
              </h3>
              <p className="text-xs text-[#526B5E]">Field crew dispatches and verified weights</p>
            </div>
            <button
              onClick={() => setActiveModule('studio')}
              className="text-xs font-semibold text-[#15803D] hover:underline whitespace-nowrap"
            >
              Recycling Studio
            </button>
          </div>

          <div className="divide-y divide-[#EDF2EF]">
            {recentActivity.map((item) => (
              <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#526B5E]">
                    <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                    <span className="font-medium text-[#0F241B] truncate">{item.locationName}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#526B5E]">
                    <span className="font-mono tabular-nums">{item.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Crew: {item.assignedCollectorName ?? 'Dispatch Pending'}
                    </span>
                    {item.actualWeightKg && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#15803D] tabular-nums">
                          {item.actualWeightKg} kg confirmed
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <StatusText status={item.status} />
                  {item.tokensAwarded && (
                    <div className="text-[11px] font-mono text-[#15803D] tabular-nums">
                      +{item.tokensAwarded} EcoTokens
                    </div>
                  )}
                </div>
              </div>
            ))}
            {recentActivity.length === 0 && (
              <div className="py-8 text-center text-xs text-[#526B5E]">
                <Package className="w-6 h-6 mx-auto mb-2 opacity-50" />
                No active dispatches yet. Verify a report in Collection Tracking to begin.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
