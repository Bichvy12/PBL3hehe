// features/operations-director/api/opsDirectorApi.ts
import axiosClient from '../../../api/axiosClient';

// ==================== Types ====================

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  success?: boolean;
}

// Branch types
export interface Branch {
  id: string;
  code: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  status: 'active' | 'paused' | 'closed';
  openingDate: string;
  managerId?: string;
  managerName?: string;
  revenueToday: number;
  orderToday: number;
  staffCount: number;
}

export interface CreateBranchRequest {
  branchID?: string;
  code?: string;
  name?: string;
  address?: string;
  city?: string;
  phone?: string;
  status?: string;
  openingDate?: string;
  managerPhone?: string;
}

export interface UpdateBranchRequest {
  code?: string;
  name?: string;
  address?: string;
  city?: string;
  phone?: string;
  status?: string;
  managerPhone?: string;
}

export interface AssignManagerRequest {
  managerPhone?: string | null;
}

// Dashboard types
export interface DashboardSummaryResponse {
  revenue: number;
  orders: number;
  averageOrderValue: number;
  growthRate: number;
  activeBranches: number;
  pausedBranches: number;
  pendingImportRequests: number;
  urgentRequestsCount: number;
  topBranches: BranchPerformance[];
  bestSellers: BestSeller[];
  alerts: Alert[];
  kpis: Kpi[];
}

export interface BranchPerformance {
  branchId: string;
  branchName: string;
  revenue: number;
  orders: number;
  growthRate: number;
  cancellationRate: number;
  customerRating?: number;
}

export interface BestSeller {
  productId: number;
  productName: string;
  quantitySold: number;
  contributionRate: number;
}

export interface Alert {
  type: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  branchId?: string;
  branchName?: string;
}

export interface Kpi {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  status: 'good' | 'warning' | 'critical';
}

export interface RevenueStatsResponse {
  period: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  growthRate: number;
  bestSellers?: any[];
  kpis?: any[];
}

// Master Menu types
export interface MasterMenuItem {
  id: number;
  sku: string;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  image: string;
  status: 'active' | 'draft' | 'inactive';
  taxRate: number;
  serviceFeeRate: number;
  availableBranches: number;
  isCombo: boolean;
  updatedAt: string;
}

export interface CreateMasterMenuItemRequest {
  sku?: string;
  name?: string;
  category?: string;
  description?: string;
  basePrice: number;
  image?: string;
  status?: string;
  taxRate: number;
  serviceFeeRate: number;
  availableBranches: number;
  isCombo: boolean;
}

export interface UpdateMasterMenuItemRequest {
  name?: string;
  category?: string;
  description?: string;
  basePrice?: number | null;
  image?: string | null;
  status?: string | null;
  taxRate?: number | null;
  serviceFeeRate?: number | null;
  availableBranches?: number | null;
}

export interface UpdateMenuPriceRequest {
  basePrice: number;
}

// Supply types
export interface Ingredient {
  id: number;
  name: string;
  unit: string;
  supplier: string;
  supplierID?: number | null;
  status: 'active' | 'inactive';
  unitCost: number;
  minStockLevel: number;
}

export interface CreateIngredientRequest {
  name?: string;
  unit?: string;
  supplier?: string;
  supplierID?: number | null;
  unitCost: number;
  minStockLevel: number;
}

export interface UpdateIngredientRequest {
  name?: string;
  unit?: string;
  supplier?: string;
  supplierID?: number | null;
  status?: string;
  unitCost?: number | null;
  minStockLevel?: number | null;
}

export interface ImportRequest {
  id: number;
  branchId: string;
  branchName: string;
  ingredientId: number;
  ingredientName: string;
  quantity: number;
  unit: string;
  reason: string;
  priority: 'normal' | 'urgent';
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface CreateImportRequestRequest {
  branchID?: string;
  ingredientID: number;
  quantity: number;
  reason?: string;
  priority?: string;
}

export interface ProcessImportRequestRequest {
  approvedBy?: string;
}

export interface TransferRequest {
  id: number;
  fromBranchId: string;
  fromBranchName: string;
  toBranchId: string;
  toBranchName: string;
  ingredientId: number;
  ingredientName: string;
  quantity: number;
  unit: string;
  status: 'scheduled' | 'in_transit' | 'completed' | 'cancelled';
  scheduledDate: string;
}

export interface CreateTransferRequestRequest {
  fromBranchID?: string;
  toBranchID?: string;
  ingredientID: number;
  quantity: number;
  scheduledDate: string;
}

// Employee types
export interface Employee {
  phoneNumber: string;
  fullName: string;
  birthDate: string;
  address: string;
  roleID: number;
  roleName?: string;
  storeID?: string;
  storeName?: string;
}

export interface CreateEmployeeRequest {
  phoneNumber?: string;
  fullName?: string;
  birthDate?: string;
  address?: string;
  roleID: number;
  storeID?: string | null;
  createAccountNow: boolean;
}

export interface UpdateEmployeeRequest {
  fullName?: string;
  birthDate?: string;
  address?: string;
  roleID: number;
  storeID?: string | null;
}

// Role types
export interface Role {
  id: number;
  roleName: string;
}

// Category types
export interface Category {
  id: number;
  categoryName: string;
}

export interface CategoryRequest {
  categoryName?: string;
}

// ==================== API Service ====================

export const opsDirectorApi = {
  // ==================== Branch APIs ====================
  getBranches: () =>
    axiosClient.get<Branch[]>('/Branch'),

  getBranchById: (id: string) =>
    axiosClient.get<Branch>(`/Branch/${id}`),

  createBranch: (data: CreateBranchRequest) =>
    axiosClient.post<Branch>('/Branch', data),

  updateBranch: (id: string, data: UpdateBranchRequest) =>
    axiosClient.put<Branch>(`/Branch/${id}`, data),

  toggleBranchStatus: (id: string) =>
    axiosClient.patch<Branch>(`/Branch/${id}/toggle-status`),

  assignBranchManager: (id: string, managerPhone: string | null) =>
    axiosClient.patch<Branch>(`/Branch/${id}/assign-manager`, { managerPhone }),

  // ==================== Dashboard APIs ====================
  getDashboardSummary: () =>
    axiosClient.get<DashboardSummaryResponse>('/Dashboard/summary'),

  getRevenueStats: (period: string = 'today') =>
    axiosClient.get<RevenueStatsResponse>('/Dashboard/revenue', { params: { period } }),

  getBranchPerformance: (period: string = 'today') =>
    axiosClient.get<BranchPerformance[]>('/Dashboard/branch-performance', { params: { period } }),

  // ==================== Master Menu APIs ====================
  getMasterMenu: (status?: string, isCombo?: boolean) =>
    axiosClient.get<MasterMenuItem[]>('/MasterMenu', { params: { status, isCombo } }),

  createMasterMenuItem: (data: CreateMasterMenuItemRequest) =>
    axiosClient.post<MasterMenuItem>('/MasterMenu', data),

  updateMasterMenuItem: (id: number, data: UpdateMasterMenuItemRequest) =>
    axiosClient.put<MasterMenuItem>(`/MasterMenu/${id}`, data),

  deleteMasterMenuItem: (id: number) =>
    axiosClient.delete(`/MasterMenu/${id}`),

  updateMenuPrice: (id: number, basePrice: number) =>
    axiosClient.patch<MasterMenuItem>(`/MasterMenu/${id}/price`, { basePrice }),

  syncMenuToBranches: () =>
    axiosClient.post('/MasterMenu/sync'),

  // ==================== Supply APIs ====================
  getIngredients: () =>
    axiosClient.get<Ingredient[]>('/Supply/ingredients'),

  createIngredient: (data: CreateIngredientRequest) =>
    axiosClient.post<Ingredient>('/Supply/ingredients', data),

  updateIngredient: (id: number, data: UpdateIngredientRequest) =>
    axiosClient.put<Ingredient>(`/Supply/ingredients/${id}`, data),

  toggleIngredient: (id: number) =>
    axiosClient.patch<Ingredient>(`/Supply/ingredients/${id}/toggle`),

  getImportRequests: (status?: string) =>
    axiosClient.get<ImportRequest[]>('/Supply/import-requests', { params: { status } }),

  createImportRequest: (data: CreateImportRequestRequest) =>
    axiosClient.post<ImportRequest>('/Supply/import-requests', data),

  approveImportRequest: (id: number, approvedBy: string) =>
    axiosClient.post<ImportRequest>(`/Supply/import-requests/${id}/approve`, { approvedBy }),

  rejectImportRequest: (id: number, approvedBy: string) =>
    axiosClient.post<ImportRequest>(`/Supply/import-requests/${id}/reject`, { approvedBy }),

  getTransferRequests: () =>
    axiosClient.get<TransferRequest[]>('/Supply/transfer-requests'),

  createTransferRequest: (data: CreateTransferRequestRequest) =>
    axiosClient.post<TransferRequest>('/Supply/transfer-requests', data),

  getBranchInventoryMatrix: () =>
    axiosClient.get<any>('/Supply/branch-inventory-matrix'),


  getSuppliers: () =>
    axiosClient.get<SupplierDto[]>('/OperationsCatalog/suppliers'),

  createSupplier: (data: CreateSupplierRequest) =>
    axiosClient.post('/OperationsCatalog/suppliers', data),

  updateSupplier: (id: number, data: UpdateSupplierRequest) =>
    axiosClient.put(`/OperationsCatalog/suppliers/${id}`, data),

  getBomLines: () =>
    axiosClient.get<BomLineDto[]>('/OperationsCatalog/bom'),

  createBomLine: (data: CreateBomLineRequest) =>
    axiosClient.post('/OperationsCatalog/bom', data),

  updateBomLine: (id: number, data: UpdateBomLineRequest) =>
    axiosClient.put(`/OperationsCatalog/bom/${id}`, data),

  deleteBomLine: (id: number) =>
    axiosClient.delete(`/OperationsCatalog/bom/${id}`),

  getChainCombos: () =>
    axiosClient.get<ChainComboDto[]>('/OperationsCatalog/combos'),

  createChainCombo: (data: CreateChainComboRequest) =>
    axiosClient.post('/OperationsCatalog/combos', data),

  updateChainCombo: (id: number, data: UpdateChainComboRequest) =>
    axiosClient.put(`/OperationsCatalog/combos/${id}`, data),

  deleteChainCombo: (id: number) =>
    axiosClient.delete(`/OperationsCatalog/combos/${id}`),

  getRolePolicies: () =>
    axiosClient.get<RolePolicyDto[]>('/OperationsCatalog/policies/roles'),

  updateRolePolicy: (id: number, data: UpdateRolePolicyRequest) =>
    axiosClient.put(`/OperationsCatalog/policies/roles/${id}`, data),

  getPricingPolicies: () =>
    axiosClient.get<PricingPolicyDto[]>('/OperationsCatalog/policies/pricing'),

  updatePricingPolicy: (id: number, data: UpdatePricingPolicyRequest) =>
    axiosClient.put(`/OperationsCatalog/policies/pricing/${id}`, data),

  getProcessPolicies: () =>
    axiosClient.get<ProcessPolicyDto[]>('/OperationsCatalog/policies/process'),

  updateProcessPolicy: (id: number, data: UpdateProcessPolicyRequest) =>
    axiosClient.put(`/OperationsCatalog/policies/process/${id}`, data),

  // ==================== Employee APIs ====================
  getEmployees: () =>
    axiosClient.get<Employee[]>('/Employee'),

  searchEmployees: (keyword?: string) =>
    axiosClient.get<Employee[]>('/Employee/search', { params: { keyword } }),

  createEmployee: (data: CreateEmployeeRequest) =>
    axiosClient.post<Employee>('/Employee', data),

  updateEmployee: (phone: string, data: UpdateEmployeeRequest) =>
    axiosClient.put<Employee>(`/Employee/${phone}`, data),

  deleteEmployee: (phone: string) =>
    axiosClient.delete(`/Employee/${phone}`),

  createEmployeeAccount: (phone: string) =>
    axiosClient.post(`/Employee/${phone}/create-account`),

  getEmployeeRoles: () =>
    axiosClient.get<Role[]>('/Employee/roles'),

  getEmployeeStores: () =>
    axiosClient.get<{ storeID: string; storeName: string }[]>('/Employee/stores'),

  // ==================== Role APIs ====================
  getRoles: () =>
    axiosClient.get<Role[]>('/Role'),

  createRole: (data: RoleRequest) =>
    axiosClient.post<Role>('/Role', data),

  deleteRole: (id: number) =>
    axiosClient.delete(`/Role/${id}`),

  // ==================== Category APIs ====================
  getCategories: () =>
    axiosClient.get<Category[]>('/Category'),

  getCategoryById: (id: number) =>
    axiosClient.get<Category>(`/Category/${id}`),

  createCategory: (data: CategoryRequest) =>
    axiosClient.post<Category>('/Category', data),

  updateCategory: (id: number, data: CategoryRequest) =>
    axiosClient.put<Category>(`/Category/${id}`, data),

  deleteCategory: (id: number) =>
    axiosClient.delete(`/Category/${id}`),

  // ==================== Promotion APIs ====================
  getActivePromotions: () =>
    axiosClient.get('/Promotion/active'),

  getPromotions: () =>
    axiosClient.get('/Promotion'),

  createPromotion: (data: CreatePromotionRequest) =>
    axiosClient.post('/Promotion', data),

  togglePromotion: (id: number) =>
    axiosClient.patch(`/Promotion/${id}/toggle`),
};

// ==================== Additional Types ====================

export interface RoleRequest {
  roleName?: string;
}

export interface CreatePromotionRequest {
  title?: string;
  code?: string;
  applicableChannel?: string;
  description?: string;
  discountType?: string;
  discountValue: number;
  minSubtotal: number;
  startDate?: string;
  endDate?: string;
}

// ==================== Operations catalog (Director) ====================

export interface SupplierDto {
  supplierID: number;
  code?: string | null;
  name: string;
  phone: string;
  email: string;
  address: string;
  rating: number;
  status: string;
  leadTimeDays: number;
  createdAt: string;
}

export interface CreateSupplierRequest {
  code?: string | null;
  name: string;
  phone: string;
  email: string;
  address: string;
  rating: number;
  status: string;
  leadTimeDays: number;
}

export interface UpdateSupplierRequest {
  code?: string | null;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  rating?: number | null;
  status?: string;
  leadTimeDays?: number | null;
}

export interface BomLineDto {
  bomLineID: number;
  masterMenuItemID: number;
  ingredientID: number;
  productName: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  wastageRate: number;
  updatedAt: string;
}

export interface CreateBomLineRequest {
  masterMenuItemID: number;
  ingredientID: number;
  quantity: number;
  unit: string;
  wastageRate: number;
}

export interface UpdateBomLineRequest {
  quantity?: number | null;
  unit?: string | null;
  wastageRate?: number | null;
}

export interface ChainComboDto {
  chainComboID: number;
  name: string;
  description: string;
  comboPrice: number;
  status: string;
  imagePath: string;
  masterMenuItemIDs: number[];
  updatedAt: string;
}

export interface CreateChainComboRequest {
  name: string;
  description: string;
  comboPrice: number;
  status: string;
  imagePath?: string;
  masterMenuItemIDs: number[];
}

export interface UpdateChainComboRequest {
  name?: string | null;
  description?: string | null;
  comboPrice?: number | null;
  status?: string | null;
  imagePath?: string | null;
  masterMenuItemIDs?: number[] | null;
}

export interface RolePolicyDto {
  rolePolicyID: number;
  policyKey?: string | null;
  roleName: string;
  description: string;
  permissions: string[];
  status: string;
}

export interface UpdateRolePolicyRequest {
  description?: string | null;
  permissions?: string[] | null;
  status?: string | null;
}

export interface PricingPolicyDto {
  pricingPolicyID: number;
  name: string;
  taxRate: number;
  serviceFeeRate: number;
  effectiveFrom: string;
  status: string;
}

export interface UpdatePricingPolicyRequest {
  taxRate?: number | null;
  serviceFeeRate?: number | null;
  effectiveFrom?: string | null;
  status?: string | null;
}

export interface ProcessPolicyDto {
  processPolicyID: number;
  code: string;
  name: string;
  description: string;
  version: string;
  status: string;
  updatedAt: string;
}

export interface UpdateProcessPolicyRequest {
  name?: string | null;
  description?: string | null;
  version?: string | null;
  status?: string | null;
}
