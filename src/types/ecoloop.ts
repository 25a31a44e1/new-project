export type ModuleId =
  | 'dashboard'
  | 'report'
  | 'tracking'
  | 'rewards'
  | 'studio'
  | 'marketplace'
  | 'activity';

export type UserRole = 'citizen' | 'collector' | 'admin';

export type WasteCategory =
  | 'bottles'
  | 'plastic bags'
  | 'packaging'
  | 'mixed plastic';

export type CollectionStatus =
  | 'Pending Verification'
  | 'Verified'
  | 'Collector Assigned'
  | 'Pickup Scheduled'
  | 'Collected'
  | 'Weighed & Confirmed'
  | 'Completed';

export type PriorityLevel = 'Urgent' | 'Elevated' | 'Standard';

export type PolymerType = 'PET #1' | 'HDPE #2' | 'PP/LDPE #4-5' | 'Mixed Polymer';

export type ProductCategory =
  | 'Planters'
  | 'Outdoor Furniture'
  | 'Storage'
  | 'Architectural Tiles'
  | 'Home Decor';

export type OrderStatus =
  | 'Order Confirmed'
  | 'Preparing Dispatch'
  | 'In Transit'
  | 'Delivered';

export interface MapCoordinate {
  x: number; // percentage 0-100 across interactive city grid
  y: number; // percentage 0-100
  zone: string;
}

export interface AIClassificationResult {
  source: 'gemini-live' | 'simulated-prototype';
  model: string;
  category: WasteCategory;
  estimatedKg: number;
  confidence: number;
  polymerType: string;
  urgency: PriorityLevel;
  summary: string;
}

export interface PlasticReport {
  id: string;
  citizenId: string;
  citizenName: string;
  imageUrl: string;
  locationName: string;
  coordinates: MapCoordinate;
  category: WasteCategory;
  estimatedKg: number;
  actualWeightKg?: number;
  description: string;
  submittedAt: string;
  status: CollectionStatus;
  priority: PriorityLevel;
  assignedCollectorId?: string;
  assignedCollectorName?: string;
  scheduledPickupTime?: string;
  collectionProofUrl?: string;
  aiClassification?: AIClassificationResult;
  tokensAwarded?: number;
  isCleanupBonus?: boolean;
  verifiedAt?: string;
  completedAt?: string;
}

export interface TokenTransaction {
  id: string;
  userId: string;
  date: string;
  type: 'earned' | 'bonus' | 'redeemed';
  amount: number;
  description: string;
  referenceId: string;
}

export interface RewardItem {
  id: string;
  title: string;
  partner: string;
  description: string;
  costTokens: number;
  category: 'Marketplace Discount' | 'Community Impact' | 'Transit & Utility';
  discountDollars?: number;
}

export interface PlasticInventoryBatch {
  polymer: PolymerType;
  label: string;
  availableKg: number;
  processedKg: number;
  compatibleCategories: ProductCategory[];
  note: string;
}

export interface RecyclingBatch {
  id: string;
  batchCode: string;
  sourceReportIds: string[];
  polymer: PolymerType;
  weightKg: number;
  currentStage: number; // 1 to 8
  targetProduct: string;
  startedAt: string;
  qualityScore: number;
}

export interface ManufacturingRecord {
  id: string;
  date: string;
  productName: string;
  category: ProductCategory;
  polymerUsed: PolymerType;
  plasticConsumedKg: number;
  unitsProduced: number;
  status: 'Quality Passed' | 'Published to Marketplace';
}

export interface RecycledProduct {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  stock: number;
  soldCount: number;
  imageUrl: string;
  plasticDivertedKg: number;
  polymerSource: PolymerType;
  createdAt: string;
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface MarketplaceOrder {
  id: string;
  customerId: string;
  customerName: string;
  shippingAddress: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  tokensUsed: number;
  tokenDiscount: number;
  totalPaid: number;
  status: OrderStatus;
  createdAt: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  zone: string;
  joinedAt: string;
  active: boolean;
}

export interface NotificationToast {
  id: string;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'warning';
}
