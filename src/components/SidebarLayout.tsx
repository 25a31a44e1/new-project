import React, { useState } from 'react';
import {
  Activity,
  Award,
  Camera,
  Factory,
  LayoutDashboard,
  Leaf,
  Menu,
  Plus,
  RotateCcw,
  ShoppingBag,
  ShoppingCart,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { useEcoLoop } from '../context/EcoLoopContext';
import { ModuleId, UserRole } from '../types/ecoloop';

const NAV_ITEMS: { id: ModuleId; num: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', num: '01', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'report', num: '02', label: 'Report Plastic', icon: Camera },
  { id: 'tracking', num: '03', label: 'Collection Tracking', icon: Truck },
  { id: 'rewards', num: '04', label: 'Rewards & Tokens', icon: Award },
  { id: 'studio', num: '05', label: 'Recycling Studio', icon: Factory },
  { id: 'marketplace', num: '06', label: 'Recycled Marketplace', icon: ShoppingBag },
  { id: 'activity', num: '07', label: 'My Activity', icon: Activity },
];

const ROLE_OPTIONS: { id: UserRole; label: string; subtitle: string }[] = [
  { id: 'citizen', label: 'Citizen', subtitle: 'Report, Earn & Shop' },
  { id: 'collector', label: 'Collection Staff', subtitle: 'Pickup & Weigh Waste' },
  { id: 'admin', label: 'Administrator', subtitle: 'Verify, Studio & Ops' },
];

export const SidebarLayout: React.FC<{
  children: React.ReactNode;
  onOpenCart?: () => void;
}> = ({ children, onOpenCart }) => {
  const {
    activeModule,
    setActiveModule,
    role,
    setRole,
    currentUser,
    cart,
    walletSummary,
    resetDemoData,
    toasts,
    dismissToast,
  } = useEcoLoop();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeModule) ?? NAV_ITEMS[0];
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0C241B] text-[#E6F1EC] select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-5 border-b border-white/10 flex items-center justify-between">
        <button
          onClick={() => {
            setActiveModule('dashboard');
            setMobileOpen(false);
          }}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] rounded-lg"
        >
          <div className="w-9 h-9 rounded-lg bg-[#16A34A] flex items-center justify-center text-white shrink-0">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-base tracking-tight text-white leading-none">
              EcoLoop AI
            </div>
            <div className="text-[11px] text-[#94B8A7] mt-1 leading-none">
              Circular Plastic Platform
            </div>
          </div>
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-2 text-[#94B8A7] hover:text-white rounded-md"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Seven Required Horizontal Navigation Rows */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary Modules">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveModule(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] ${
                isActive
                  ? 'bg-[#16A34A] text-white font-semibold'
                  : 'text-[#B8D1C5] hover:bg-white/8 hover:text-white font-medium'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span
                className={`font-mono text-xs tabular-nums shrink-0 ${
                  isActive ? 'text-white/90' : 'text-[#7AA28E]'
                }`}
              >
                {item.num}
              </span>
              <span className="truncate whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile, Demo Role Switcher & Settings */}
      <div className="p-4 border-t border-white/10 space-y-3 bg-[#091D15]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#1C4534] border border-white/15 flex items-center justify-center text-xs font-semibold text-[#86EFAC] shrink-0">
              {currentUser.name
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{currentUser.name}</div>
              <div className="text-[11px] text-[#8FB3A2] truncate">{currentUser.zone}</div>
            </div>
          </div>
          <button
            onClick={resetDemoData}
            title="Reset demo state to initial data"
            className="p-1.5 text-[#8FB3A2] hover:text-white hover:bg-white/10 rounded-md transition-colors shrink-0"
            aria-label="Reset demo data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#8FB3A2]">
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Active Role (Demo Switcher)</span>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-black/25 border border-white/10">
            {ROLE_OPTIONS.map((opt) => {
              const selected = role === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setRole(opt.id)}
                  className={`px-1.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap truncate ${
                    selected
                      ? 'bg-[#16A34A] text-white'
                      : 'text-[#A3C2B4] hover:text-white hover:bg-white/5'
                  }`}
                  title={opt.subtitle}
                >
                  {opt.id === 'collector' ? 'Staff' : opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8F7] text-[#11241B]">
      {/* Fixed Left Sidebar (Desktop) */}
      <aside className="hidden lg:block w-[264px] shrink-0 fixed inset-y-0 left-0 z-30 border-r border-[#0B1F17]">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[272px] max-w-[85vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[264px] flex flex-col min-w-0">
        {/* Contextual Workspace Header (No competing top horizontal nav) */}
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-[#E1EAE5] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#1C3B2D] hover:bg-[#ECF3EF]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#5C786A] hidden sm:inline whitespace-nowrap">EcoLoop AI</span>
              <span className="text-[#B8CBC1] hidden sm:inline">/</span>
              <span className="font-mono text-xs text-[#15803D] font-semibold tabular-nums">
                {activeNav.num}
              </span>
              <h1 className="font-display font-semibold text-[#0F241B] truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-3 text-xs text-[#4C6659] pr-2 border-r border-[#E1EAE5]">
              <span>
                Role:{' '}
                <strong className="text-[#0F241B] font-semibold">
                  {role === 'citizen'
                    ? 'Citizen'
                    : role === 'collector'
                      ? 'Collection Staff'
                      : 'Administrator'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-[#15803D]">
                {walletSummary.availableTokens} EcoTokens
              </span>
            </div>

            {onOpenCart && (
              <button
                onClick={onOpenCart}
                className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D7E4DD] bg-white hover:bg-[#F3F8F5] text-xs font-medium text-[#153024] transition-colors whitespace-nowrap shrink-0"
              >
                <ShoppingCart className="w-4 h-4 text-[#15803D]" />
                <span>Cart</span>
                <span className="font-mono tabular-nums font-semibold text-[#15803D]">
                  ({cartCount})
                </span>
              </button>
            )}

            <button
              onClick={() => setActiveModule('report')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Report Plastic Waste</span>
              <span className="sm:hidden">Report</span>
            </button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1380px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Live Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="bg-[#0D281E] text-white border border-white/15 rounded-xl p-3.5 shadow-lg flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#86EFAC]">{toast.title}</div>
                <div className="text-xs text-[#D3E5DC] mt-0.5 leading-relaxed">{toast.detail}</div>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="p-1 text-[#8FB3A2] hover:text-white rounded"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
