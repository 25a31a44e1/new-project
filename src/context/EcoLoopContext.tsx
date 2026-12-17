import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AIClassificationResult,
  CartItem,
  CollectionStatus,
  ManufacturingRecord,
  MapCoordinate,
  MarketplaceOrder,
  ModuleId,
  NotificationToast,
  OrderStatus,
  PlasticInventoryBatch,
  PlasticReport,
  PlatformUser,
  PolymerType,
  PriorityLevel,
  ProductCategory,
  RecycledProduct,
  RecyclingBatch,
  RewardItem,
  TokenTransaction,
  UserRole,
  WasteCategory,
} from '../types/ecoloop';
import {
  INITIAL_INVENTORY,
  INITIAL_MANUFACTURING_RECORDS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_RECYCLING_BATCHES,
  INITIAL_REPORTS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
} from '../data/seedData';

const STORAGE_KEY = 'ecoloop_ai_state_v1';

interface PersistedState {
  role: UserRole;
  activeModule: ModuleId;
  reports: PlasticReport[];
  transactions: TokenTransaction[];
  inventory: PlasticInventoryBatch[];
  recyclingBatches: RecyclingBatch[];
  manufacturingRecords: ManufacturingRecord[];
  products: RecycledProduct[];
  orders: MarketplaceOrder[];
  users: PlatformUser[];
  cart: CartItem[];
  storeCreditDollars: number;
}

const DEFAULT_STATE: PersistedState = {
  role: 'citizen',
  activeModule: 'dashboard',
  reports: INITIAL_REPORTS,
  transactions: INITIAL_TRANSACTIONS,
  inventory: INITIAL_INVENTORY,
  recyclingBatches: INITIAL_RECYCLING_BATCHES,
  manufacturingRecords: INITIAL_MANUFACTURING_RECORDS,
  products: INITIAL_PRODUCTS,
  orders: INITIAL_ORDERS,
  users: INITIAL_USERS,
  cart: [],
  storeCreditDollars: 0,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function categoryToPolymer(cat: WasteCategory): PolymerType {
  switch (cat) {
    case 'bottles':
      return 'PET #1';
    case 'plastic bags':
      return 'PP/LDPE #4-5';
    case 'packaging':
      return 'HDPE #2';
    default:
      return 'Mixed Polymer';
  }
}

export function computePriority(kg: number, locationName: string): PriorityLevel {
  const lower = locationName.toLowerCase();
  if (
    kg >= 18 ||
    lower.includes('drain') ||
    lower.includes('culvert') ||
    lower.includes('harbor') ||
    lower.includes('school')
  ) {
    return 'Urgent';
  }
  if (kg >= 8 || lower.includes('park') || lower.includes('transit')) {
    return 'Elevated';
  }
  return 'Standard';
}

interface EcoLoopContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  currentUser: PlatformUser;
  reports: PlasticReport[];
  transactions: TokenTransaction[];
  inventory: PlasticInventoryBatch[];
  recyclingBatches: RecyclingBatch[];
  manufacturingRecords: ManufacturingRecord[];
  products: RecycledProduct[];
  orders: MarketplaceOrder[];
  users: PlatformUser[];
  cart: CartItem[];
  storeCreditDollars: number;
  toasts: NotificationToast[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, detail: string, tone?: NotificationToast['tone']) => void;
  walletSummary: {
    availableTokens: number;
    earnedTokens: number;
    redeemedTokens: number;
    level: string;
    nextLevelTokens: number;
    progressPct: number;
  };
  dashboardStats: {
    totalPlasticKg: number;
    reportsSubmitted: number;
    completedCollections: number;
    activeCollections: number;
    totalTokensDistributed: number;
    productsAvailable: number;
    productsSold: number;
    co2AvoidedKg: number;
  };
  submitReport: (input: {
    imageUrl: string;
    locationName: string;
    coordinates: MapCoordinate;
    category: WasteCategory;
    estimatedKg: number;
    description: string;
    aiClassification?: AIClassificationResult;
  }) => PlasticReport;
  findNearbyDuplicate: (locationName: string, coords: MapCoordinate) => PlasticReport | null;
  updateReportStatus: (
    reportId: string,
    status: CollectionStatus,
    extras?: {
      assignedCollectorId?: string;
      scheduledPickupTime?: string;
      actualWeightKg?: number;
      collectionProofUrl?: string;
    }
  ) => void;
  verifyAndIssueRewards: (reportId: string, confirmedKg: number) => void;
  redeemReward: (reward: RewardItem) => boolean;
  advanceRecyclingBatch: (batchId: string) => void;
  createRecycledProduct: (input: {
    polymer: PolymerType;
    category: ProductCategory;
    name: string;
    imageUrl: string;
    description: string;
    quantity: number;
    kgPerUnit: number;
    price: number;
  }) => { ok: boolean; error?: string };
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  placeOrder: (input: {
    customerName: string;
    shippingAddress: string;
    tokensToApply: number;
  }) => MarketplaceOrder | null;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  toggleUserActive: (userId: string) => void;
  resetDemoData: () => void;
}

const EcoLoopContext = createContext<EcoLoopContextValue | null>(null);

export const EcoLoopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toasts, setToasts] = useState<NotificationToast[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors on very large base64 uploads
    }
  }, [state]);

  const pushToast = (
    title: string,
    detail: string,
    tone: NotificationToast['tone'] = 'success'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const currentUser = useMemo(() => {
    if (state.role === 'citizen') {
      return state.users.find((u) => u.id === 'usr-citizen-1') ?? state.users[0];
    }
    if (state.role === 'collector') {
      return state.users.find((u) => u.id === 'usr-collector-1') ?? state.users[0];
    }
    return state.users.find((u) => u.id === 'usr-admin-1') ?? state.users[0];
  }, [state.role, state.users]);

  const walletSummary = useMemo(() => {
    const citizenTxns = state.transactions.filter((t) => t.userId === 'usr-citizen-1');
    const earnedTokens = citizenTxns
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    const redeemedTokens = Math.abs(
      citizenTxns.filter((t) => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)
    );
    const availableTokens = Math.max(0, earnedTokens - redeemedTokens);

    let level = 'Circular Starter';
    let nextLevelTokens = 250;
    if (earnedTokens >= 800) {
      level = 'Ecosystem Architect';
      nextLevelTokens = 1200;
    } else if (earnedTokens >= 400) {
      level = 'Evergreen Guardian';
      nextLevelTokens = 800;
    } else if (earnedTokens >= 250) {
      level = 'Street Steward';
      nextLevelTokens = 400;
    }
    const progressPct = Math.min(100, Math.round((earnedTokens / nextLevelTokens) * 100));

    return {
      availableTokens,
      earnedTokens,
      redeemedTokens,
      level,
      nextLevelTokens,
      progressPct,
    };
  }, [state.transactions]);

  const dashboardStats = useMemo(() => {
    const verifiedReports = state.reports.filter(
      (r) => r.status === 'Weighed & Confirmed' || r.status === 'Completed'
    );
    const collectedFromReports = verifiedReports.reduce(
      (sum, r) => sum + (r.actualWeightKg ?? r.estimatedKg),
      0
    );
    // Base historical city totals + live interactive reports
    const baseHistoricalKg = 1310.4;
    const totalPlasticKg = Number((baseHistoricalKg + collectedFromReports).toFixed(1));
    const completedCollections =
      38 + state.reports.filter((r) => r.status === 'Completed').length;
    const activeCollections = state.reports.filter((r) => r.status !== 'Completed').length;
    const totalTokensDistributed =
      12840 +
      state.transactions
        .filter((t) => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0);
    const productsAvailable = state.products.reduce((sum, p) => sum + p.stock, 0);
    const productsSold = state.products.reduce((sum, p) => sum + p.soldCount, 0);
    const co2AvoidedKg = Math.round(totalPlasticKg * 2.1);

    return {
      totalPlasticKg,
      reportsSubmitted: 42 + state.reports.length,
      completedCollections,
      activeCollections,
      totalTokensDistributed,
      productsAvailable,
      productsSold,
      co2AvoidedKg,
    };
  }, [state.reports, state.transactions, state.products]);

  const setRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, role }));
    const label =
      role === 'citizen' ? 'Citizen View' : role === 'collector' ? 'Collection Staff View' : 'Administrator View';
    pushToast(`Switched to ${label}`, 'Permissions and operational controls updated.', 'info');
  };

  const setActiveModule = (activeModule: ModuleId) => {
    setState((prev) => ({ ...prev, activeModule }));
  };

  const findNearbyDuplicate = (locationName: string, coords: MapCoordinate): PlasticReport | null => {
    const active = state.reports.filter((r) => r.status !== 'Completed');
    const normalizedInput = locationName.trim().toLowerCase();
    for (const r of active) {
      const dist = Math.hypot(r.coordinates.x - coords.x, r.coordinates.y - coords.y);
      const wordsMatch =
        normalizedInput.length > 5 &&
        r.locationName
          .toLowerCase()
          .split(/\s+/)
          .some((w) => w.length > 4 && normalizedInput.includes(w));
      if (dist <= 9 || wordsMatch) {
        return r;
      }
    }
    return null;
  };

  const submitReport: EcoLoopContextValue['submitReport'] = (input) => {
    const idNumber = 1046 + state.reports.length;
    const newReport: PlasticReport = {
      id: `ECO-2026-${idNumber}`,
      citizenId: 'usr-citizen-1',
      citizenName:
        state.users.find((u) => u.id === 'usr-citizen-1')?.name ?? 'Aarav Patel',
      imageUrl: input.imageUrl,
      locationName: input.locationName,
      coordinates: input.coordinates,
      category: input.category,
      estimatedKg: input.estimatedKg,
      description: input.description,
      submittedAt: new Date().toISOString(),
      status: 'Pending Verification',
      priority: computePriority(input.estimatedKg, input.locationName),
      aiClassification: input.aiClassification,
    };

    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
    }));
    pushToast(
      `Report ${newReport.id} Submitted`,
      'Queued for admin verification and visible on the live collection map.'
    );
    return newReport;
  };

  const updateReportStatus: EcoLoopContextValue['updateReportStatus'] = (
    reportId,
    status,
    extras
  ) => {
    setState((prev) => {
      const nextReports = prev.reports.map((r) => {
        if (r.id !== reportId) return r;
        const collector = extras?.assignedCollectorId
          ? prev.users.find((u) => u.id === extras.assignedCollectorId)
          : undefined;
        return {
          ...r,
          status,
          assignedCollectorId: extras?.assignedCollectorId ?? r.assignedCollectorId,
          assignedCollectorName: collector?.name ?? r.assignedCollectorName,
          scheduledPickupTime: extras?.scheduledPickupTime ?? r.scheduledPickupTime,
          actualWeightKg: extras?.actualWeightKg ?? r.actualWeightKg,
          collectionProofUrl: extras?.collectionProofUrl ?? r.collectionProofUrl,
        };
      });
      return { ...prev, reports: nextReports };
    });
    pushToast(`Status Updated: ${reportId}`, `Collection stage moved to "${status}".`, 'info');
  };

  const verifyAndIssueRewards: EcoLoopContextValue['verifyAndIssueRewards'] = (
    reportId,
    confirmedKg
  ) => {
    const target = state.reports.find((r) => r.id === reportId);
    if (!target || target.tokensAwarded) return;

    const baseTokens = Math.round(confirmedKg * 10);
    const bonusTokens = confirmedKg >= 10 ? 25 : 0;
    const totalTokens = baseTokens + bonusTokens;
    const polymer = categoryToPolymer(target.category);
    const now = new Date().toISOString();

    const newTxns: TokenTransaction[] = [
      {
        id: `TXN-${Date.now().toString().slice(-4)}`,
        userId: target.citizenId,
        date: now,
        type: 'earned',
        amount: baseTokens,
        description: `Verified ${confirmedKg.toFixed(1)} kg ${target.category} collection (10 tokens/kg)`,
        referenceId: target.id,
      },
    ];

    if (bonusTokens > 0) {
      newTxns.push({
        id: `TXN-${(Date.now() + 1).toString().slice(-4)}`,
        userId: target.citizenId,
        date: now,
        type: 'bonus',
        amount: bonusTokens,
        description: 'Community Hotspot Cleanup Bonus (>=10 kg verified)',
        referenceId: target.id,
      });
    }

    const newBatch: RecyclingBatch = {
      id: `rb-${Date.now()}`,
      batchCode: `BATCH-${polymer.split(' ')[0]}-${Math.floor(420 + Math.random() * 80)}`,
      sourceReportIds: [target.id],
      polymer,
      weightKg: confirmedKg,
      currentStage: 1,
      targetProduct: 'Queued for Studio Allocation',
      startedAt: now.slice(0, 10),
      qualityScore: 94,
    };

    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId
          ? {
              ...r,
              actualWeightKg: confirmedKg,
              status: 'Completed',
              tokensAwarded: totalTokens,
              isCleanupBonus: bonusTokens > 0,
              verifiedAt: now,
              completedAt: now,
            }
          : r
      ),
      transactions: [...newTxns, ...prev.transactions],
      inventory: prev.inventory.map((inv) =>
        inv.polymer === polymer
          ? {
              ...inv,
              availableKg: Number((inv.availableKg + confirmedKg).toFixed(1)),
            }
          : inv
      ),
      recyclingBatches: [newBatch, ...prev.recyclingBatches],
    }));

    pushToast(
      `Weight Verified & ${totalTokens} EcoTokens Issued`,
      `${confirmedKg.toFixed(1)} kg ${polymer} added to Recycling Studio inventory.`
    );
  };

  const redeemReward: EcoLoopContextValue['redeemReward'] = (reward) => {
    if (walletSummary.availableTokens < reward.costTokens) {
      pushToast('Insufficient EcoTokens', `You need ${reward.costTokens} EcoTokens for this reward.`, 'warning');
      return false;
    }

    const txn: TokenTransaction = {
      id: `TXN-${Date.now().toString().slice(-4)}`,
      userId: 'usr-citizen-1',
      date: new Date().toISOString(),
      type: 'redeemed',
      amount: -reward.costTokens,
      description: `Redeemed: ${reward.title}`,
      referenceId: reward.id.toUpperCase(),
    };

    setState((prev) => ({
      ...prev,
      transactions: [txn, ...prev.transactions],
      storeCreditDollars: prev.storeCreditDollars + (reward.discountDollars ?? 0),
    }));

    pushToast(
      `Reward Redeemed: ${reward.title}`,
      reward.discountDollars
        ? `$${reward.discountDollars} store credit added to your Marketplace checkout.`
        : 'Impact certificate logged in your activity history.'
    );
    return true;
  };

  const advanceRecyclingBatch = (batchId: string) => {
    setState((prev) => ({
      ...prev,
      recyclingBatches: prev.recyclingBatches.map((b) =>
        b.id === batchId && b.currentStage < 8
          ? { ...b, currentStage: b.currentStage + 1 }
          : b
      ),
    }));
    pushToast('Recycling Batch Progressed', 'Batch advanced to the next circular processing stage.', 'info');
  };

  const createRecycledProduct: EcoLoopContextValue['createRecycledProduct'] = (input) => {
    const inv = state.inventory.find((i) => i.polymer === input.polymer);
    if (!inv) return { ok: false, error: 'Selected polymer inventory not found.' };
    if (!inv.compatibleCategories.includes(input.category)) {
      return {
        ok: false,
        error: `${input.polymer} cannot be safely moulded into ${input.category}. Compatible categories: ${inv.compatibleCategories.join(', ')}.`,
      };
    }

    const totalPlasticNeeded = Number((input.quantity * input.kgPerUnit).toFixed(1));
    if (totalPlasticNeeded > inv.availableKg) {
      return {
        ok: false,
        error: `Requires ${totalPlasticNeeded} kg of ${input.polymer}, but only ${inv.availableKg} kg is available.`,
      };
    }

    const newProduct: RecycledProduct = {
      id: `prod-${Date.now()}`,
      name: input.name,
      category: input.category,
      description: input.description,
      price: input.price,
      stock: input.quantity,
      soldCount: 0,
      imageUrl: input.imageUrl,
      plasticDivertedKg: input.kgPerUnit,
      polymerSource: input.polymer,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const newRecord: ManufacturingRecord = {
      id: `MFG-${Math.floor(810 + Math.random() * 180)}`,
      date: new Date().toISOString().slice(0, 10),
      productName: input.name,
      category: input.category,
      polymerUsed: input.polymer,
      plasticConsumedKg: totalPlasticNeeded,
      unitsProduced: input.quantity,
      status: 'Published to Marketplace',
    };

    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) =>
        item.polymer === input.polymer
          ? {
              ...item,
              availableKg: Number((item.availableKg - totalPlasticNeeded).toFixed(1)),
              processedKg: Number((item.processedKg + totalPlasticNeeded).toFixed(1)),
            }
          : item
      ),
      products: [newProduct, ...prev.products],
      manufacturingRecords: [newRecord, ...prev.manufacturingRecords],
    }));

    pushToast(
      `Published: ${input.name}`,
      `${input.quantity} units listed in the Recycled Marketplace (${totalPlasticNeeded} kg ${input.polymer} transformed).`
    );
    return { ok: true };
  };

  const addToCart = (productId: string, qty = 1) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return;

    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      const nextCart = existing
        ? prev.cart.map((c) =>
            c.productId === productId
              ? { ...c, quantity: Math.min(product.stock, c.quantity + qty) }
              : c
          )
        : [...prev.cart, { productId, quantity: Math.min(product.stock, qty) }];
      return { ...prev, cart: nextCart };
    });
    pushToast('Added to Cart', `${product.name} added to your EcoLoop cart.`, 'info');
  };

  const updateCartQty = (productId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        qty <= 0
          ? prev.cart.filter((c) => c.productId !== productId)
          : prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: qty } : c)),
    }));
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const placeOrder: EcoLoopContextValue['placeOrder'] = (input) => {
    if (state.cart.length === 0) return null;

    const lineItems = state.cart
      .map((item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          productName: prod.name,
          quantity: Math.min(item.quantity, prod.stock),
          unitPrice: prod.price,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.quantity > 0);

    if (lineItems.length === 0) return null;

    const subtotal = lineItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const maxTokenDiscount = Math.floor(subtotal * 0.4); // up to 40% via EcoTokens
    const requestedTokens = Math.min(input.tokensToApply, walletSummary.availableTokens);
    const tokenDiscount = Math.min(maxTokenDiscount, Math.floor(requestedTokens / 10));
    const actualTokensUsed = tokenDiscount * 10;
    const creditUsed = Math.min(state.storeCreditDollars, Math.max(0, subtotal - tokenDiscount));
    const totalPaid = Math.max(0, subtotal - tokenDiscount - creditUsed);

    const order: MarketplaceOrder = {
      id: `ORD-${Math.floor(5030 + Math.random() * 900)}`,
      customerId: 'usr-citizen-1',
      customerName: input.customerName,
      shippingAddress: input.shippingAddress,
      items: lineItems,
      subtotal,
      tokensUsed: actualTokensUsed,
      tokenDiscount: tokenDiscount + creditUsed,
      totalPaid,
      status: 'Order Confirmed',
      createdAt: new Date().toISOString(),
    };

    const nextTxns = [...state.transactions];
    if (actualTokensUsed > 0) {
      nextTxns.unshift({
        id: `TXN-${Date.now().toString().slice(-4)}`,
        userId: 'usr-citizen-1',
        date: order.createdAt,
        type: 'redeemed',
        amount: -actualTokensUsed,
        description: `Applied EcoTokens discount on ${order.id}`,
        referenceId: order.id,
      });
    }

    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      cart: [],
      storeCreditDollars: Math.max(0, prev.storeCreditDollars - creditUsed),
      transactions: nextTxns,
      products: prev.products.map((p) => {
        const bought = lineItems.find((li) => li.productId === p.id);
        if (!bought) return p;
        return {
          ...p,
          stock: Math.max(0, p.stock - bought.quantity),
          soldCount: p.soldCount + bought.quantity,
        };
      }),
    }));

    pushToast(
      `Order ${order.id} Confirmed`,
      'Your recycled product order is now visible in Admin Order Management and My Activity.'
    );
    return order;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
    pushToast(`Order ${orderId} Updated`, `Fulfillment status set to "${status}".`, 'info');
  };

  const toggleUserActive = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    pushToast('Demo Environment Reset', 'All modules restored to baseline demonstration state.', 'info');
  };

  return (
    <EcoLoopContext.Provider
      value={{
        role: state.role,
        setRole,
        activeModule: state.activeModule,
        setActiveModule,
        currentUser,
        reports: state.reports,
        transactions: state.transactions,
        inventory: state.inventory,
        recyclingBatches: state.recyclingBatches,
        manufacturingRecords: state.manufacturingRecords,
        products: state.products,
        orders: state.orders,
        users: state.users,
        cart: state.cart,
        storeCreditDollars: state.storeCreditDollars,
        toasts,
        dismissToast,
        pushToast,
        walletSummary,
        dashboardStats,
        submitReport,
        findNearbyDuplicate,
        updateReportStatus,
        verifyAndIssueRewards,
        redeemReward,
        advanceRecyclingBatch,
        createRecycledProduct,
        addToCart,
        updateCartQty,
        clearCart,
        placeOrder,
        updateOrderStatus,
        toggleUserActive,
        resetDemoData,
      }}
    >
      {children}
    </EcoLoopContext.Provider>
  );
};

export function useEcoLoop() {
  const ctx = useContext(EcoLoopContext);
  if (!ctx) throw new Error('useEcoLoop must be used inside EcoLoopProvider');
  return ctx;
}
