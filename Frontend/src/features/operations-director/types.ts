export type BranchStatus = 'active' | 'paused' | 'closed';
export type MasterMenuStatus = 'active' | 'inactive' | 'draft';
export type IngredientStatus = 'active' | 'inactive';
export type SupplierStatus = 'active' | 'inactive';
export type ImportPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ImportRequestStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type TransferRequestStatus = 'draft' | 'scheduled' | 'in_transit' | 'completed' | 'cancelled';
export type OperationKpiStatus = 'good' | 'warning' | 'bad';
export type PolicyStatus = 'draft' | 'active' | 'inactive' | 'archived';
export type ReportPeriod = 'today' | '7days' | 'month' | 'quarter';

export interface OperationsBranch {
  id: string;
  code: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  openingDate: string;
  status: BranchStatus;
  managerId?: string;
  managerName?: string;
  revenueToday: number;
  orderToday: number;
  staffCount: number;
}

export interface OperationsManager {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  status: 'available' | 'assigned';
}

export interface MasterMenuItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  image: string;
  status: MasterMenuStatus;
  taxRate: number;
  serviceFeeRate: number;
  availableBranches: number;
  updatedAt: string;
  isCombo: boolean;
}

export interface MasterCombo {
  id: string;
  name: string;
  itemIds: string[];
  comboPrice: number;
  status: MasterMenuStatus;
  description: string;
  image?: string;
}

export interface Ingredient {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  safetyStock: number;
  status: IngredientStatus;
  defaultSupplierId?: string;
}

export interface Supplier {
  id: string;
  code?: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  rating: number;
  status: SupplierStatus;
  leadTimeDays: number;
}

export interface BomItem {
  id: string;
  productId: string;
  productName: string;
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  wastageRate: number;
}

export interface ChainImportRequest {
  id: string;
  branchId: string;
  branchName: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  reason: string;
  priority: ImportPriority;
  status: ImportRequestStatus;
  requestedAt: string;
  approvedBy?: string;
}

export interface TransferRequest {
  id: string;
  fromBranchId: string;
  fromBranchName: string;
  toBranchId: string;
  toBranchName: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  status: TransferRequestStatus;
  scheduledDate: string;
}

export interface ChainRevenueStat {
  period: ReportPeriod;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  growthRate: number;
}

export interface BranchPerformance {
  branchId: string;
  branchName: string;
  revenue: number;
  orders: number;
  growthRate: number;
  cancellationRate: number;
  customerRating: number;
}

export interface ChainBestSeller {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
  contributionRate: number;
}

export interface OperationKpi {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  status: OperationKpiStatus;
}

export interface RolePolicy {
  id: string;
  roleName: string;
  description: string;
  permissions: string[];
  status: 'active' | 'inactive';
}

export interface PricingPolicy {
  id: string;
  name: string;
  taxRate: number;
  serviceFeeRate: number;
  effectiveFrom: string;
  status: 'active' | 'inactive';
}

export interface ProcessPolicy {
  id: string;
  code: string;
  name: string;
  description: string;
  version: string;
  status: 'draft' | 'active' | 'archived';
  updatedAt: string;
}
export interface MenuSyncState {
  status: 'idle' | 'synced';
  lastSyncedAt?: string;
  affectedBranches: number;
}

export interface OpsCategory {
  id: string;
  categoryName: string;
}

export interface OpsPromotion {
  id: string;
  title: string;
  code: string;
  applicableChannel: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minSubtotal: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
}
