import React from 'react';
import { Award, CheckCircle2, Leaf, Package, ShoppingBag, Truck } from 'lucide-react';
import { useEcoLoop } from '../context/EcoLoopContext';
import { SafeImage, StatusText } from './StatusIndicator';

export const MyActivityModule: React.FC = () => {
  const {
    currentUser,
    reports,
    transactions,
    orders,
    walletSummary,
    setActiveModule,
  } = useEcoLoop();

  const myReports = reports.filter((r) => r.citizenId === 'usr-citizen-1');
  const totalEstimatedKg = myReports.reduce((s, r) => s + r.estimatedKg, 0);
  const totalVerifiedKg = myReports.reduce((s, r) => s + (r.actualWeightKg ?? 0), 0);
  const co2DivertedKg = Number((totalVerifiedKg * 2.1).toFixed(1));
  const bottlesEquivalent = Math.round(totalVerifiedKg * 42);
  const redemptions = transactions.filter((t) => t.type === 'redeemed');

  return (
    <div className="space-y-6">
      {/* Personal Environmental Impact Card */}
      <section className="bg-[#0D281E] text-white rounded-2xl p-6 sm:p-8 border border-[#1B4736]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#86EFAC]">
              <Leaf className="w-4 h-4" />
              <span>Personal Circular Impact Summary · {currentUser.name}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight headline-balance">
              You have diverted {totalVerifiedKg.toFixed(1)} kg of verified plastic from public streets.
            </h2>
            <p className="text-xs sm:text-sm text-[#B8D3C6] leading-relaxed">
              Equivalent to keeping roughly {bottlesEquivalent.toLocaleString()} single-use bottles out of local parks and storm drains, avoiding {co2DivertedKg} kg of CO2e emissions.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="p-3.5 rounded-xl bg-white/8 border border-white/10">
              <div className="text-[11px] text-[#9DC1B0]">My Reports</div>
              <div className="font-display text-xl font-bold tabular-nums mt-1">
                {myReports.length}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/8 border border-white/10">
              <div className="text-[11px] text-[#9DC1B0]">Estimated</div>
              <div className="font-display text-xl font-bold tabular-nums mt-1">
                {totalEstimatedKg.toFixed(1)} kg
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/8 border border-white/10">
              <div className="text-[11px] text-[#9DC1B0]">Verified Mass</div>
              <div className="font-display text-xl font-bold text-[#86EFAC] tabular-nums mt-1">
                {totalVerifiedKg.toFixed(1)} kg
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white/8 border border-white/10">
              <div className="text-[11px] text-[#9DC1B0]">Tokens Earned</div>
              <div className="font-display text-xl font-bold text-[#86EFAC] tabular-nums mt-1">
                {walletSummary.earnedTokens}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* My Plastic Reports & Collection Status */}
      <section className="bg-white rounded-xl border border-[#E1EAE5] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F241B]">
              My Submitted Plastic Reports &amp; Pickup Status
            </h3>
            <p className="text-xs text-[#526B5E]">
              Track every report from initial submission to verified scale weight and EcoToken payout.
            </p>
          </div>
          <button
            onClick={() => setActiveModule('report')}
            className="px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold"
          >
            Submit New Report
          </button>
        </div>

        <div className="divide-y divide-[#EDF2EF]">
          {myReports.map((report) => (
            <div
              key={report.id}
              className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <SafeImage
                  src={report.imageUrl}
                  alt={report.locationName}
                  className="w-16 h-12 rounded-lg object-cover border border-[#E1EAE5] shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F241B]">
                      {report.id}
                    </span>
                    <span className="text-xs text-[#526B5E] capitalize">
                      · {report.category}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-[#153024] truncate">
                    {report.locationName}
                  </div>
                  <div className="text-xs text-[#526B5E] tabular-nums">
                    Submitted {new Date(report.submittedAt).toLocaleDateString()} · Est.{' '}
                    {report.estimatedKg} kg
                    {report.actualWeightKg ? ` · Confirmed ${report.actualWeightKg} kg` : ''}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <StatusText status={report.status} />
                {report.tokensAwarded ? (
                  <span className="font-mono text-xs font-bold text-[#15803D] tabular-nums">
                    +{report.tokensAwarded} pts
                  </span>
                ) : (
                  <button
                    onClick={() => setActiveModule('tracking')}
                    className="text-xs font-semibold text-[#15803D] hover:underline"
                  >
                    Inspect Map
                  </button>
                )}
              </div>
            </div>
          ))}

          {myReports.length === 0 && (
            <div className="py-10 text-center text-xs text-[#526B5E]">
              <Truck className="w-6 h-6 mx-auto mb-2 opacity-40" />
              You have not submitted any plastic waste reports yet.
            </div>
          )}
        </div>
      </section>

      {/* Bottom Split: Reward Redemptions & Purchased Recycled Products */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reward Redemptions */}
        <div className="bg-white rounded-xl border border-[#E1EAE5] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#15803D]" />
              <h3 className="font-display text-base font-bold text-[#0F241B]">
                Reward Redemption History
              </h3>
            </div>
            <button
              onClick={() => setActiveModule('rewards')}
              className="text-xs font-semibold text-[#15803D] hover:underline"
            >
              Redeem More
            </button>
          </div>

          <div className="divide-y divide-[#EDF2EF]">
            {redemptions.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#153024] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                    <span className="truncate">{item.description}</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#526B5E] mt-0.5 tabular-nums">
                    {new Date(item.date).toLocaleDateString()} · {item.referenceId}
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#0F241B] tabular-nums shrink-0">
                  {item.amount} pts
                </span>
              </div>
            ))}
            {redemptions.length === 0 && (
              <div className="py-8 text-center text-xs text-[#526B5E]">
                No EcoToken redemptions yet. Visit Rewards &amp; Tokens to claim vouchers.
              </div>
            )}
          </div>
        </div>

        {/* Purchased Recycled Products & Order Tracking */}
        <div className="bg-white rounded-xl border border-[#E1EAE5] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#15803D]" />
              <h3 className="font-display text-base font-bold text-[#0F241B]">
                Purchased Recycled Products &amp; Tracking
              </h3>
            </div>
            <button
              onClick={() => setActiveModule('marketplace')}
              className="text-xs font-semibold text-[#15803D] hover:underline"
            >
              Visit Store
            </button>
          </div>

          <div className="divide-y divide-[#EDF2EF]">
            {orders.map((order) => (
              <div key={order.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F241B]">{order.id}</span>
                    <StatusText status={order.status} />
                  </div>
                  <div className="text-xs font-medium text-[#153024] truncate mt-0.5">
                    {order.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                  </div>
                  <div className="text-[11px] text-[#526B5E] mt-0.5">
                    {order.shippingAddress}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-xs font-bold text-[#0F241B] tabular-nums">
                    ${order.totalPaid}
                  </div>
                  <div className="text-[11px] font-mono text-[#526B5E] tabular-nums">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
            {orders.length === 0 && (
              <div className="py-8 text-center text-xs text-[#526B5E]">
                <Package className="w-6 h-6 mx-auto mb-2 opacity-40" />
                No recycled product orders placed yet.
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
