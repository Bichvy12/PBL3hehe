import type {
  BomItem,
  BranchPerformance,
  ChainBestSeller,
  ChainImportRequest,
  ChainRevenueStat,
  ImportPriority,
  Ingredient,
  MasterCombo,
  MasterMenuItem,
  MasterMenuStatus,
  OperationsBranch,
  OperationsManager,
  PricingPolicy,
  ProcessPolicy,
  RolePolicy,
  Supplier,
  TransferRequest,
  OpsPromotion,
} from '../types';

/** Đọc thuộc tính linh hoạt (PascalCase / camelCase). */
function pick<T>(obj: Record<string, unknown> | null | undefined, ...keys: string[]): T | undefined {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const key of keys) {
    if (key in obj && obj[key] !== undefined && obj[key] !== null) {
      return obj[key] as T;
    }
  }
  return undefined;
}

function toIsoDate(value: unknown): string {
  if (value == null) return new Date().toISOString();
  if (typeof value === 'string') return value.includes('T') ? value : `${value}T00:00:00.000Z`;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapBranchStatus(raw: string | undefined): OperationsBranch['status'] {
  const s = (raw ?? 'active').toLowerCase();
  if (s === 'paused' || s === 'closed' || s === 'active') return s as OperationsBranch['status'];
  return 'active';
}

function mapMenuStatus(raw: string | undefined): MasterMenuStatus {
  const s = (raw ?? 'draft').toLowerCase();
  if (s === 'active' || s === 'inactive' || s === 'draft') return s as MasterMenuStatus;
  return 'draft';
}

export function mapBranchDto(raw: unknown): OperationsBranch {
  const o = raw as Record<string, unknown>;
  const id = String(pick<string>(o, 'branchID', 'BranchID', 'id') ?? '');
  const opening = pick<string | Date>(o, 'openingDate', 'OpeningDate');
  const managerPhone = pick<string | null>(o, 'managerPhone', 'ManagerPhone');

  return {
    id,
    code: String(pick(o, 'code', 'Code') ?? ''),
    name: String(pick(o, 'name', 'Name') ?? ''),
    address: String(pick(o, 'address', 'Address') ?? ''),
    city: String(pick(o, 'city', 'City') ?? ''),
    phone: String(pick(o, 'phone', 'Phone') ?? ''),
    openingDate: opening ? toIsoDate(opening).slice(0, 10) : new Date().toISOString().slice(0, 10),
    status: mapBranchStatus(String(pick(o, 'status', 'Status') ?? 'active')),
    managerId: managerPhone ?? undefined,
    managerName: pick<string | null>(o, 'managerName', 'ManagerName') ?? undefined,
    revenueToday: Number(pick(o, 'revenueToday', 'RevenueToday') ?? 0),
    orderToday: Number(pick(o, 'orderToday', 'OrderToday') ?? 0),
    staffCount: Number(pick(o, 'staffCount', 'StaffCount') ?? 0),
  };
}

export function mapDashboardSummary(raw: unknown): {
  revenueStatsToday: ChainRevenueStat;
  bestSellers: ChainBestSeller[];
} {
  const o = raw as Record<string, unknown>;
  const revenue = Number(o.revenue ?? 0);
  const orders = Number(o.orders ?? 0);
  const avg = Number(o.averageOrderValue ?? (orders > 0 ? revenue / orders : 0));
  const growth = Number(o.growthRate ?? 0);

  const revenueStatsToday: ChainRevenueStat = {
    period: 'today',
    revenue,
    orders,
    averageOrderValue: avg,
    growthRate: growth,
  };

  const rawSellers = Array.isArray(o.bestSellers) ? o.bestSellers : [];
  const bestSellers: ChainBestSeller[] = rawSellers.map((row: unknown) => {
    const r = row as Record<string, unknown>;
    const pid = pick(r, 'productId', 'ProductId');
    return {
      productId: String(pid ?? ''),
      productName: String(pick(r, 'productName', 'ProductName') ?? ''),
      quantitySold: Number(pick(r, 'quantitySold', 'QuantitySold') ?? 0),
      revenue: 0,
      contributionRate: Number(pick(r, 'contributionRate', 'ContributionRate') ?? 0),
    };
  });

  return { revenueStatsToday, bestSellers };
}

export function mapBranchPerformanceRow(raw: unknown): BranchPerformance {
  const r = raw as Record<string, unknown>;
  return {
    branchId: String(pick(r, 'branchId', 'BranchId', 'branchID') ?? ''),
    branchName: String(pick(r, 'branchName', 'BranchName') ?? ''),
    revenue: Number(pick(r, 'revenue', 'Revenue') ?? 0),
    orders: Number(pick(r, 'orders', 'Orders') ?? 0),
    growthRate: Number(pick(r, 'growthRate', 'GrowthRate') ?? 0),
    cancellationRate: Number(pick(r, 'cancellationRate', 'CancellationRate') ?? 0),
    customerRating: Number(pick(r, 'customerRating', 'CustomerRating') ?? 0),
  };
}

export function mapMasterMenuItemDto(raw: unknown): MasterMenuItem {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'masterMenuItemID', 'MasterMenuItemID', 'id');
  const updated = pick<string | Date>(r, 'updatedAt', 'UpdatedAt');
  return {
    id: String(id ?? ''),
    sku: String(pick(r, 'sku', 'SKU') ?? ''),
    name: String(pick(r, 'name', 'Name') ?? ''),
    category: String(pick(r, 'category', 'Category') ?? ''),
    description: String(pick(r, 'description', 'Description') ?? ''),
    basePrice: Number(pick(r, 'basePrice', 'BasePrice') ?? 0),
    image: String(pick(r, 'image', 'Image') ?? ''),
    status: mapMenuStatus(String(pick(r, 'status', 'Status') ?? 'draft')),
    taxRate: Number(pick(r, 'taxRate', 'TaxRate') ?? 0),
    serviceFeeRate: Number(pick(r, 'serviceFeeRate', 'ServiceFeeRate') ?? 0),
    availableBranches: Number(pick(r, 'availableBranches', 'AvailableBranches') ?? 0),
    updatedAt: updated ? toIsoDate(updated) : new Date().toISOString(),
    isCombo: Boolean(pick(r, 'isCombo', 'IsCombo')),
  };
}

function mapIngredientPriority(apiPriority: string): ImportPriority {
  const p = (apiPriority ?? 'normal').toLowerCase();
  if (p === 'urgent') return 'urgent';
  if (p === 'high') return 'high';
  if (p === 'normal') return 'medium';
  if (p === 'low') return 'low';
  if (p === 'medium') return 'medium';
  return 'medium';
}

export function mapIngredientDto(raw: unknown): Ingredient {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'ingredientID', 'IngredientID', 'id');
  return {
    id: String(id ?? ''),
    code: String(pick(r, 'code', 'Code') ?? `NL-${pick(r, 'ingredientID', 'IngredientID') ?? ''}`),
    name: String(pick(r, 'name', 'Name') ?? ''),
    category: String(pick(r, 'category', 'Category') ?? 'Kho'),
    unit: String(pick(r, 'unit', 'Unit') ?? ''),
    safetyStock: Number(pick(r, 'minStockLevel', 'MinStockLevel') ?? 0),
    status: String(pick(r, 'status', 'Status') ?? 'active').toLowerCase() === 'inactive' ? 'inactive' : 'active',
    defaultSupplierId: (() => {
      const sid = pick(r, 'supplierID', 'SupplierID');
      if (sid === undefined || sid === null || sid === '') return undefined;
      return String(sid);
    })(),
  };
}

export function mapSupplierRow(raw: unknown): Supplier {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'supplierID', 'SupplierID');
  const status = String(pick(r, 'status', 'Status') ?? 'active').toLowerCase();
  return {
    id: String(id ?? ''),
    code: String(pick(r, 'code', 'Code') ?? ''),
    name: String(pick(r, 'name', 'Name') ?? ''),
    phone: String(pick(r, 'phone', 'Phone') ?? ''),
    email: String(pick(r, 'email', 'Email') ?? ''),
    address: String(pick(r, 'address', 'Address') ?? ''),
    rating: Number(pick(r, 'rating', 'Rating') ?? 0),
    status: status === 'inactive' ? 'inactive' : 'active',
    leadTimeDays: Number(pick(r, 'leadTimeDays', 'LeadTimeDays') ?? 0),
  };
}

export function mapBomLineRow(raw: unknown): BomItem {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'bomLineID', 'BomLineID');
  return {
    id: String(id ?? ''),
    productId: String(pick(r, 'masterMenuItemID', 'MasterMenuItemID') ?? ''),
    productName: String(pick(r, 'productName', 'ProductName') ?? ''),
    ingredientId: String(pick(r, 'ingredientID', 'IngredientID') ?? ''),
    ingredientName: String(pick(r, 'ingredientName', 'IngredientName') ?? ''),
    quantity: Number(pick(r, 'quantity', 'Quantity') ?? 0),
    unit: String(pick(r, 'unit', 'Unit') ?? ''),
    wastageRate: Number(pick(r, 'wastageRate', 'WastageRate') ?? 0),
  };
}

export function mapChainComboRow(raw: unknown): MasterCombo {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'chainComboID', 'ChainComboID');
  const mids = pick<number[] | unknown>(r, 'masterMenuItemIDs', 'MasterMenuItemIDs');
  const ids = Array.isArray(mids) ? mids.map((x) => String(x)) : [];
  const st = String(pick(r, 'status', 'Status') ?? 'draft').toLowerCase();
  let status: MasterCombo['status'] = 'draft';
  if (st === 'active') status = 'active';
  else if (st === 'inactive') status = 'inactive';
  return {
    id: String(id ?? ''),
    name: String(pick(r, 'name', 'Name') ?? ''),
    itemIds: ids,
    comboPrice: Number(pick(r, 'comboPrice', 'ComboPrice') ?? 0),
    status,
    description: String(pick(r, 'description', 'Description') ?? ''),
    image: String(pick(r, 'imagePath', 'ImagePath') ?? ''),
  };
}

export function mapRolePolicyRow(raw: unknown): RolePolicy {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'rolePolicyID', 'RolePolicyID');
  const perms = pick<string[]>(r, 'permissions', 'Permissions');
  return {
    id: String(id ?? ''),
    roleName: String(pick(r, 'roleName', 'RoleName') ?? ''),
    description: String(pick(r, 'description', 'Description') ?? ''),
    permissions: Array.isArray(perms) ? perms : [],
    status: String(pick(r, 'status', 'Status') ?? 'active').toLowerCase() === 'inactive' ? 'inactive' : 'active',
  };
}

export function mapPricingPolicyRow(raw: unknown): PricingPolicy {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'pricingPolicyID', 'PricingPolicyID');
  const eff = pick<string | Date>(r, 'effectiveFrom', 'EffectiveFrom');
  return {
    id: String(id ?? ''),
    name: String(pick(r, 'name', 'Name') ?? ''),
    taxRate: Number(pick(r, 'taxRate', 'TaxRate') ?? 0),
    serviceFeeRate: Number(pick(r, 'serviceFeeRate', 'ServiceFeeRate') ?? 0),
    effectiveFrom: eff ? toIsoDate(eff).slice(0, 10) : new Date().toISOString().slice(0, 10),
    status: String(pick(r, 'status', 'Status') ?? 'active').toLowerCase() === 'inactive' ? 'inactive' : 'active',
  };
}

export function mapProcessPolicyRow(raw: unknown): ProcessPolicy {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'processPolicyID', 'ProcessPolicyID');
  const upd = pick<string | Date>(r, 'updatedAt', 'UpdatedAt');
  const st = String(pick(r, 'status', 'Status') ?? 'draft').toLowerCase();
  let status: ProcessPolicy['status'] = 'draft';
  if (st === 'active') status = 'active';
  else if (st === 'archived') status = 'archived';
  return {
    id: String(id ?? ''),
    code: String(pick(r, 'code', 'Code') ?? ''),
    name: String(pick(r, 'name', 'Name') ?? ''),
    description: String(pick(r, 'description', 'Description') ?? ''),
    version: String(pick(r, 'version', 'Version') ?? ''),
    status,
    updatedAt: upd ? toIsoDate(upd) : new Date().toISOString(),
  };
}

export function mapImportRequestDto(raw: unknown): ChainImportRequest {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'importRequestID', 'ImportRequestID', 'id');
  const requestedAt = pick<string | Date>(r, 'requestedAt', 'RequestedAt');
  return {
    id: String(id ?? ''),
    branchId: String(pick(r, 'branchID', 'BranchID', 'branchId') ?? ''),
    branchName: String(pick(r, 'branchName', 'BranchName') ?? ''),
    ingredientName: String(pick(r, 'ingredientName', 'IngredientName') ?? ''),
    quantity: Number(pick(r, 'quantity', 'Quantity') ?? 0),
    unit: String(pick(r, 'unit', 'Unit') ?? ''),
    reason: String(pick(r, 'reason', 'Reason') ?? ''),
    priority: mapIngredientPriority(String(pick(r, 'priority', 'Priority') ?? 'normal')),
    status: String(pick(r, 'status', 'Status') ?? 'pending').toLowerCase() as ChainImportRequest['status'],
    requestedAt: requestedAt ? toIsoDate(requestedAt) : new Date().toISOString(),
    approvedBy: pick<string | null>(r, 'approvedBy', 'ApprovedBy') ?? undefined,
  };
}

export function mapTransferRequestDto(raw: unknown): TransferRequest {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'transferRequestID', 'TransferRequestID', 'id');
  const scheduled = pick<string | Date>(r, 'scheduledDate', 'ScheduledDate');
  const rawStatus = String(pick(r, 'status', 'Status') ?? 'scheduled').toLowerCase();

  let status: TransferRequest['status'] = 'scheduled';
  const s = rawStatus.toLowerCase();
  if (s === 'completed') status = 'completed';
  else if (s === 'cancelled') status = 'cancelled';
  else if (s === 'in_transit' || s === 'in transit') status = 'in_transit';
  else if (s === 'draft') status = 'draft';
  else status = 'scheduled';

  return {
    id: String(id ?? ''),
    fromBranchId: String(pick(r, 'fromBranchID', 'FromBranchID', 'fromBranchId') ?? ''),
    fromBranchName: String(pick(r, 'fromBranchName', 'FromBranchName') ?? ''),
    toBranchId: String(pick(r, 'toBranchID', 'ToBranchID', 'toBranchId') ?? ''),
    toBranchName: String(pick(r, 'toBranchName', 'ToBranchName') ?? ''),
    ingredientName: String(pick(r, 'ingredientName', 'IngredientName') ?? ''),
    quantity: Number(pick(r, 'quantity', 'Quantity') ?? 0),
    unit: String(pick(r, 'unit', 'Unit') ?? ''),
    status,
    scheduledDate: scheduled ? toIsoDate(scheduled).slice(0, 10) : new Date().toISOString().slice(0, 10),
  };
}

/** API EmployeeDto không có roleID; lọc theo RoleName (quản lý cửa hàng). */
export function isLikelyStoreManager(roleName: string | undefined): boolean {
  if (!roleName) return false;
  const n = roleName.toLowerCase();
  return n.includes('quản lý') || n.includes('store') || n.includes('manager');
}

export function mapEmployeeToManager(raw: unknown, assignedPhones: Set<string>): OperationsManager {
  const r = raw as Record<string, unknown>;
  const phone = String(pick(r, 'phoneNumber', 'PhoneNumber') ?? '');
  const fullName = String(pick(r, 'fullName', 'FullName') ?? phone);
  return {
    id: phone,
    fullName,
    email: String(pick(r, 'email', 'Email') ?? ''),
    phone,
    status: assignedPhones.has(phone) ? 'assigned' : 'available',
  };
}

export function parseServiceResult(data: unknown): { success: boolean; message: string; data: unknown } {
  const o = (data ?? {}) as Record<string, unknown>;
  const hasSuccessProp = ('success' in o) || ('Success' in o) || ('ok' in o) || ('Ok' in o);
  return {
    success: hasSuccessProp ? Boolean(o.success ?? o.Success ?? o.ok ?? o.Ok) : true,
    message: String(o.message ?? o.Message ?? ''),
    data: o.data !== undefined ? o.data : o.Data,
  };
}

export function mapPromotionDto(raw: unknown): OpsPromotion {
  const r = raw as Record<string, unknown>;
  const id = pick(r, 'promotionID', 'PromotionID', 'id');
  const start = pick<string | Date>(r, 'startDate', 'StartDate');
  const end = pick<string | Date>(r, 'endDate', 'EndDate');

  return {
    id: String(id ?? ''),
    title: String(pick(r, 'title', 'Title') ?? ''),
    code: String(pick(r, 'code', 'Code') ?? ''),
    applicableChannel: String(pick(r, 'applicableChannel', 'ApplicableChannel') ?? 'all'),
    description: String(pick(r, 'description', 'Description') ?? ''),
    discountType: (String(pick(r, 'discountType', 'DiscountType') ?? 'percent').toLowerCase() === 'fixed' ? 'fixed' : 'percent'),
    discountValue: Number(pick(r, 'discountValue', 'DiscountValue') ?? 0),
    minSubtotal: Number(pick(r, 'minSubtotal', 'MinSubtotal') ?? 0),
    isActive: Boolean(pick(r, 'isActive', 'IsActive')),
    startDate: start ? toIsoDate(start).slice(0, 10) : undefined,
    endDate: end ? toIsoDate(end).slice(0, 10) : undefined,
  };
}
