import React from 'react';
import { Award, CheckCircle2, Coins, Gift, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useEcoLoop } from '../context/EcoLoopContext';
import { REWARD_CATALOG } from '../data/seedData';

export const RewardsTokensModule: React.FC = () => {
  const {
    currentUser,
    walletSummary,
    transactions,
    storeCreditDollars,
    redeemReward,
    setActiveModule,
  } = useEcoLoop();

  return (
    <div className="space-y-6">
      {/* Top Wallet Hero + Digital Reward Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Digital EcoLoop Reward Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0D281E] via-[#133A2B] to-[#0A2018] text-white rounded-2xl p-6 border border-[#22543F] flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#86EFAC]">EcoLoop Digital Member Card</div>
              <div className="font-display text-lg font-bold text-white mt-0.5">
                {currentUser.name}
              </div>
              <div className="text-xs text-[#9DC1B0]">{walletSummary.level}</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
              <Award className="w-5 h-5 text-[#4ADE80]" />
            </div>
          </div>

          <div className="my-6">
            <div className="text-xs text-[#A9CCBC]">Available Balance</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="font-display text-4xl font-bold text-white tabular-nums">
                {walletSummary.availableTokens.toLocaleString()}
              </span>
              <span className="text-sm font-medium text-[#86EFAC]">EcoTokens</span>
            </div>
            {storeCreditDollars > 0 && (
              <div className="mt-2 text-xs text-[#86EFAC] font-medium tabular-nums">
                +${storeCreditDollars} Marketplace Discount Credit Active
              </div>
            )}
          </div>

          <div className="space-y-2 pt-4 border-t border-white/12">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A9CCBC]">Tier Progress</span>
              <span className="font-mono tabular-nums text-white">
                {walletSummary.earnedTokens} / {walletSummary.nextLevelTokens} pts
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                style={{ width: `${walletSummary.progressPct}%` }}
                className="h-full bg-[#4ADE80] rounded-full transition-all duration-300"
              />
            </div>
            <div className="text-[11px] text-[#9DC1B0]">
              Internal platform sustainability points only (not cryptocurrency or cash).
            </div>
          </div>
        </div>

        {/* Summary Stats & Formula Breakdown */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E1EAE5] p-6 flex flex-col justify-between space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#F6FAF8] border border-[#E1EAE5]">
              <div className="text-xs text-[#526B5E]">Total Earned</div>
              <div className="font-display text-2xl font-bold text-[#0F241B] tabular-nums mt-1">
                {walletSummary.earnedTokens.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#15803D] mt-1">From verified collections</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F6FAF8] border border-[#E1EAE5]">
              <div className="text-xs text-[#526B5E]">Tokens Redeemed</div>
              <div className="font-display text-2xl font-bold text-[#0F241B] tabular-nums mt-1">
                {walletSummary.redeemedTokens.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#526B5E] mt-1">Discounts &amp; eco actions</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F6FAF8] border border-[#E1EAE5]">
              <div className="text-xs text-[#526B5E]">Store Credit Ready</div>
              <div className="font-display text-2xl font-bold text-[#15803D] tabular-nums mt-1">
                ${storeCreditDollars}
              </div>
              <div className="text-[11px] text-[#526B5E] mt-1">Usable at checkout</div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-[#DCE8E1] bg-[#FBFDFC] space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F241B]">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" />
              <span>Smart Rewards Engine Calculation Rules</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#4C6659]">
              <div className="flex items-center justify-between py-1.5 border-b border-[#EDF2EF]">
                <span>Verified Weight Rate</span>
                <span className="font-mono font-semibold text-[#0F241B] tabular-nums">
                  1 kg = 10 EcoTokens
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-[#EDF2EF]">
                <span>Cleanup Bonus (&ge;10 kg)</span>
                <span className="font-mono font-semibold text-[#15803D] tabular-nums">
                  +25 EcoTokens
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span>Checkout Conversion</span>
                <span className="font-mono font-semibold text-[#0F241B] tabular-nums">
                  10 EcoTokens = $1.00 off
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span>Verification Trigger</span>
                <span className="font-medium text-[#0F241B]">Actual confirmed scale weight</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reward Redemption Catalog */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F241B]">
              Redeem EcoTokens
            </h2>
            <p className="text-xs text-[#526B5E]">
              Exchange verified sustainability points for Recycled Marketplace vouchers or civic green programs.
            </p>
          </div>
          <button
            onClick={() => setActiveModule('marketplace')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D7E4DD] bg-white hover:bg-[#F3F8F5] text-xs font-semibold text-[#153024]"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Spend Tokens in Marketplace</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {REWARD_CATALOG.map((reward) => {
            const canAfford = walletSummary.availableTokens >= reward.costTokens;
            return (
              <div
                key={reward.id}
                className="bg-white rounded-xl border border-[#E1EAE5] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#526B5E]">
                    <span>{reward.category}</span>
                    <span>{reward.partner}</span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#0F241B]">
                    {reward.title}
                  </h3>
                  <p className="text-xs text-[#526B5E] leading-relaxed">
                    {reward.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EDF2EF] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-xs font-mono font-bold text-[#0D281E] tabular-nums">
                    <Coins className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>{reward.costTokens} pts</span>
                  </div>
                  <button
                    onClick={() => redeemReward(reward)}
                    disabled={!canAfford}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      canAfford
                        ? 'bg-[#15803D] hover:bg-[#166534] text-white'
                        : 'bg-[#EEF3F0] text-[#849B8F] cursor-not-allowed'
                    }`}
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>{canAfford ? 'Redeem' : 'Locked'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Digital Transaction History */}
      <section className="bg-white rounded-xl border border-[#E1EAE5] p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F241B]">
              EcoToken Transaction Ledger
            </h3>
            <p className="text-xs text-[#526B5E]">
              Complete record of verified weight payouts, cleanup bonuses, and redemptions.
            </p>
          </div>
          <span className="font-mono text-xs text-[#526B5E] tabular-nums">
            {transactions.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E1EAE5] text-[#526B5E]">
                <th className="py-2.5 pr-4 font-semibold">Transaction ID</th>
                <th className="py-2.5 pr-4 font-semibold">Date</th>
                <th className="py-2.5 pr-4 font-semibold">Activity</th>
                <th className="py-2.5 pr-4 font-semibold">Reference</th>
                <th className="py-2.5 text-right font-semibold">EcoTokens</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2EF]">
              {transactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-[#F8FBF9]">
                  <td className="py-3 pr-4 font-mono text-[#0F241B] tabular-nums">{txn.id}</td>
                  <td className="py-3 pr-4 font-mono text-[#526B5E] tabular-nums">
                    {new Date(txn.date).toLocaleDateString()}
                  </td>
                  <td className="py-3 pr-4 text-[#153024]">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          txn.amount > 0 ? 'text-[#15803D]' : 'text-[#526B5E]'
                        }`}
                      />
                      <span>{txn.description}</span>
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#526B5E]">{txn.referenceId}</td>
                  <td
                    className={`py-3 text-right font-mono font-bold tabular-nums ${
                      txn.amount > 0 ? 'text-[#15803D]' : 'text-[#0F241B]'
                    }`}
                  >
                    {txn.amount > 0 ? `+${txn.amount}` : txn.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
