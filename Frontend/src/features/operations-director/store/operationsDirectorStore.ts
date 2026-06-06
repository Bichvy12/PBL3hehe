import { create } from 'zustand';
import { opsDirectorApi } from '../api/opsDirectorApi';
import {
  isLikelyStoreManager,
  mapBomLineRow,
  mapBranchDto,
  mapBranchPerformanceRow,
  mapChainComboRow,
  mapDashboardSummary,
  mapEmployeeToManager,
  mapImportRequestDto,
  mapIngredientDto,
  mapMasterMenuItemDto,
  mapPricingPolicyRow,
  mapProcessPolicyRow,
  mapRolePolicyRow,
  mapSupplierRow,
  mapTransferRequestDto,
  parseServiceResult,
  mapPromotionDto,
} from './operationsDirectorMappers';
import type {
  BomItem,
  BranchPerformance,
  ChainBestSeller,
  ChainImportRequest,
  ChainRevenueStat,
  Ingredient,
  MasterCombo,
  MasterMenuItem,
  MenuSyncState,
  OperationKpi,
  OperationsBranch,
  OperationsManager,
  OpsCategory,
  PricingPolicy,
  ProcessPolicy,
  RolePolicy,
  ReportPeriod,
  Supplier,
  TransferRequest,
  OpsPromotion,
} from '../types';

interface OperationsDirectorState {
  branches: OperationsBranch[];
  managers: OperationsManager[];
  masterMenuItems: MasterMenuItem[];
  combos: MasterCombo[];
  ingredients: Ingredient[];
  suppliers: Supplier[];
  bomItems: BomItem[];
  importRequests: ChainImportRequest[];
  transferRequests: TransferRequest[];
  revenueStats: ChainRevenueStat[];
  branchPerformance: BranchPerformance[];
  bestSellers: ChainBestSeller[];
  operationKpis: OperationKpi[];
  rolePolicies: RolePolicy[];
  pricingPolicies: PricingPolicy[];
  processPolicies: ProcessPolicy[];
  promotions: OpsPromotion[];
  menuSync: MenuSyncState;
  branchInventoryMatrix: { branches: any[]; matrix: any[] };
  fetchBranchInventoryMatrix: () => Promise<void>;

  hydrateFromApi: () => Promise<void>;
  fetchDashboardSummary: () => Promise<void>;
  fetchReportsData: (period: ReportPeriod) => Promise<void>;
  fetchBranches: () => Promise<void>;
  fetchManagers: () => Promise<void>;
  fetchMasterMenu: () => Promise<void>;
  fetchSupplyData: () => Promise<void>;
  fetchOperationsCatalog: () => Promise<void>;
  fetchPromotions: () => Promise<void>;
  createPromotion: (data: Omit<OpsPromotion, 'id' | 'isActive'>) => Promise<boolean>;
  togglePromotion: (id: string) => Promise<void>;

  addBranch: (payload: Omit<OperationsBranch, 'id' | 'revenueToday' | 'orderToday' | 'staffCount'>) => Promise<void>;
  updateBranch: (branchId: string, payload: Partial<OperationsBranch>) => Promise<void>;
  toggleBranchStatus: (branchId: string) => Promise<void>;
  assignBranchManager: (branchId: string, managerPhone: string) => Promise<void>;

  addMenuItem: (payload: Omit<MasterMenuItem, 'id' | 'updatedAt'>) => Promise<void>;
  updateMenuItem: (itemId: string, payload: Partial<MasterMenuItem>) => Promise<void>;
  deleteOrDeactivateMenuItem: (itemId: string) => Promise<void>;
  updateMenuPrice: (itemId: string, basePrice: number) => Promise<void>;
  addCombo: (payload: Omit<MasterCombo, 'id'>) => Promise<boolean>;
  updateCombo: (comboId: string, payload: Partial<MasterCombo>) => Promise<void>;
  deleteCombo: (comboId: string) => Promise<boolean>;
  syncMenuToBranches: () => Promise<void>;

  addIngredient: (payload: Omit<Ingredient, 'id'>) => Promise<boolean>;
  updateIngredient: (ingredientId: string, payload: Partial<Ingredient>) => Promise<void>;
  addSupplier: (payload: Omit<Supplier, 'id'>) => Promise<boolean>;
  updateSupplier: (supplierId: string, payload: Partial<Supplier>) => Promise<void>;
  addBomItem: (payload: Omit<BomItem, 'id'>) => Promise<boolean>;
  updateBomItem: (bomId: string, payload: Partial<BomItem>) => Promise<void>;

  approveImportRequest: (requestId: string, approvedBy: string) => Promise<void>;
  rejectImportRequest: (requestId: string, approvedBy: string) => Promise<void>;
  createTransferRequest: (
    payload: Omit<TransferRequest, 'id' | 'status'> & { ingredientId: string },
  ) => Promise<boolean>;

  updateRolePolicy: (policyId: string, payload: Partial<RolePolicy>) => Promise<void>;
  updatePricingPolicy: (policyId: string, payload: Partial<PricingPolicy>) => Promise<void>;
  updateProcessPolicy: (policyId: string, payload: Partial<ProcessPolicy>) => Promise<void>;

  categories: OpsCategory[];
  fetchCategories: () => Promise<void>;
  addCategory: (categoryName: string) => Promise<boolean>;
  updateCategory: (id: string, categoryName: string) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
}

function assignedManagerPhones(branches: OperationsBranch[]): Set<string> {
  return new Set(branches.map((b) => b.managerId).filter(Boolean) as string[]);
}

async function loadManagers(branches: OperationsBranch[]): Promise<OperationsManager[]> {
  const res = await opsDirectorApi.getEmployees();
  const rows = Array.isArray(res.data) ? res.data : [];
  const assigned = assignedManagerPhones(branches);
  return rows
    .filter((row) => isLikelyStoreManager(row.roleName))
    .map((row) => mapEmployeeToManager(row as unknown as Record<string, unknown>, assigned));
}

export const useOperationsDirectorStore = create<OperationsDirectorState>((set, get) => ({
  branches: [],
  managers: [],
  masterMenuItems: [],
  combos: [],
  ingredients: [],
  suppliers: [],
  bomItems: [],
  importRequests: [],
  transferRequests: [],
  revenueStats: [],
  branchPerformance: [],
  bestSellers: [],
  operationKpis: [],
  rolePolicies: [],
  pricingPolicies: [],
  processPolicies: [],
  promotions: [],
  menuSync: { status: 'idle', affectedBranches: 0 },
  categories: [],
  branchInventoryMatrix: { branches: [], matrix: [] },

  fetchBranches: async () => {
    try {
      const res = await opsDirectorApi.getBranches();
      const raw = Array.isArray(res.data) ? res.data : [];
      const branches = raw.map((row) => mapBranchDto(row));
      set({ branches });
      const managers = await loadManagers(branches);
      set({ managers });
    } catch (error) {
      console.warn('Không tải được danh sách chi nhánh:', error);
    }
  },

  fetchManagers: async () => {
    try {
      const managers = await loadManagers(get().branches);
      set({ managers });
    } catch (error) {
      console.warn('Không tải được danh sách nhân sự:', error);
    }
  },

  fetchDashboardSummary: async () => {
    try {
      const [summaryRes, perfRes] = await Promise.all([
        opsDirectorApi.getDashboardSummary(),
        opsDirectorApi.getBranchPerformance(),
      ]);

      const { revenueStatsToday, bestSellers } = mapDashboardSummary(summaryRes.data);
      const perfRaw = Array.isArray(perfRes.data) ? perfRes.data : [];
      const branchPerformance = perfRaw.map((row) => mapBranchPerformanceRow(row));

      const sortedPerf = [...branchPerformance].sort((a, b) => b.revenue - a.revenue);

      const kpisRaw = Array.isArray((summaryRes.data as any).kpis) ? (summaryRes.data as any).kpis : [];
      const operationKpis = kpisRaw.map((k: any) => ({
        id: String(k.id),
        name: String(k.name),
        value: Number(k.value),
        target: Number(k.target),
        unit: String(k.unit),
        status: String(k.status) as any,
      }));

      set({
        revenueStats: [revenueStatsToday],
        bestSellers,
        branchPerformance: sortedPerf,
        operationKpis,
      });
    } catch (error) {
      console.warn('Không tải được tổng quan dashboard:', error);
    }
  },

  fetchReportsData: async (period) => {
    try {
      const [revRes, perfRes] = await Promise.all([
        opsDirectorApi.getRevenueStats(period),
        opsDirectorApi.getBranchPerformance(period),
      ]);

      const revData = revRes.data;
      const revenueStat = {
        period: revData.period as ReportPeriod,
        revenue: Number(revData.revenue),
        orders: Number(revData.orders),
        averageOrderValue: Number(revData.averageOrderValue),
        growthRate: Number(revData.growthRate),
      };

      const perfRaw = Array.isArray(perfRes.data) ? perfRes.data : [];
      const branchPerformance = perfRaw.map((row) => mapBranchPerformanceRow(row));
      const sortedPerf = [...branchPerformance].sort((a, b) => b.revenue - a.revenue);

      const bestSellersRaw = Array.isArray(revData.bestSellers) ? revData.bestSellers : [];
      const bestSellers = bestSellersRaw.map((item: any) => ({
        productId: String(item.productId || ''),
        productName: String(item.productName || ''),
        quantitySold: Number(item.quantitySold || 0),
        revenue: Number(item.revenue || 0),
        contributionRate: Number(item.contributionRate || 0)
      }));

      const kpisRaw = Array.isArray(revData.kpis) ? revData.kpis : [];
      const operationKpis = kpisRaw.map((k: any) => ({
        id: String(k.id),
        name: String(k.name),
        value: Number(k.value),
        target: Number(k.target),
        unit: String(k.unit),
        status: String(k.status) as any
      }));

      set((state) => {
        const otherStats = state.revenueStats.filter((x) => x.period !== period);
        return {
          revenueStats: [...otherStats, revenueStat],
          branchPerformance: sortedPerf,
          bestSellers,
          operationKpis,
        };
      });
    } catch (error) {
      console.warn(`Không tải được báo cáo cho kỳ ${period}:`, error);
    }
  },

  fetchMasterMenu: async () => {
    try {
      const res = await opsDirectorApi.getMasterMenu();
      const raw = Array.isArray(res.data) ? res.data : [];
      set({ masterMenuItems: raw.map((row) => mapMasterMenuItemDto(row)) });
    } catch (error) {
      console.warn('Không tải được master menu:', error);
    }
  },

  fetchSupplyData: async () => {
    try {
      const [ingRes, impRes, trRes] = await Promise.all([
        opsDirectorApi.getIngredients(),
        opsDirectorApi.getImportRequests(),
        opsDirectorApi.getTransferRequests(),
      ]);
      const ingRaw = Array.isArray(ingRes.data) ? ingRes.data : [];
      const impRaw = Array.isArray(impRes.data) ? impRes.data : [];
      const trRaw = Array.isArray(trRes.data) ? trRes.data : [];
      set({
        ingredients: ingRaw.map((row) => mapIngredientDto(row)),
        importRequests: impRaw.map((row) => mapImportRequestDto(row)),
        transferRequests: trRaw.map((row) => mapTransferRequestDto(row)),
      });
    } catch (error) {
      console.warn('Không tải được dữ liệu cung ứng:', error);
    }
  },

  fetchOperationsCatalog: async () => {
    try {
      const [supRes, bomRes, comboRes, roleRes, priceRes, procRes] = await Promise.all([
        opsDirectorApi.getSuppliers(),
        opsDirectorApi.getBomLines(),
        opsDirectorApi.getChainCombos(),
        opsDirectorApi.getRolePolicies(),
        opsDirectorApi.getPricingPolicies(),
        opsDirectorApi.getProcessPolicies(),
      ]);
      set({
        suppliers: (Array.isArray(supRes.data) ? supRes.data : []).map((row) => mapSupplierRow(row)),
        bomItems: (Array.isArray(bomRes.data) ? bomRes.data : []).map((row) => mapBomLineRow(row)),
        combos: (Array.isArray(comboRes.data) ? comboRes.data : []).map((row) => mapChainComboRow(row)),
        rolePolicies: (Array.isArray(roleRes.data) ? roleRes.data : []).map((row) => mapRolePolicyRow(row)),
        pricingPolicies: (Array.isArray(priceRes.data) ? priceRes.data : []).map((row) => mapPricingPolicyRow(row)),
        processPolicies: (Array.isArray(procRes.data) ? procRes.data : []).map((row) => mapProcessPolicyRow(row)),
      });
    } catch (error) {
      console.warn('Không tải được catalog (NCC, BOM, combo, policy):', error);
    }
  },

  hydrateFromApi: async () => {
    const store = get();
    await Promise.all([
      store.fetchBranches(),
      store.fetchDashboardSummary(),
      store.fetchMasterMenu(),
      store.fetchSupplyData(),
      store.fetchOperationsCatalog(),
      store.fetchCategories(),
      store.fetchBranchInventoryMatrix(),
      store.fetchPromotions(),
    ]);
  },

  fetchBranchInventoryMatrix: async () => {
    try {
      const res = await opsDirectorApi.getBranchInventoryMatrix();
      set({ branchInventoryMatrix: res.data || { branches: [], matrix: [] } });
    } catch (error) {
      console.warn('Không tải được ma trận tồn kho liên chi nhánh:', error);
    }
  },

  addBranch: async (payload) => {
    const managerPhone = payload.managerId ?? undefined;
    const branchID = payload.code.trim();
    try {
      const res = await opsDirectorApi.createBranch({
        branchID,
        code: payload.code.trim(),
        name: payload.name.trim(),
        address: payload.address.trim(),
        city: payload.city.trim(),
        phone: payload.phone.trim(),
        status: payload.status,
        openingDate: payload.openingDate,
        managerPhone,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không tạo được chi nhánh.');
        return;
      }
      await get().fetchBranches();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi tạo chi nhánh. Kiểm tra mã chi nhánh (branchID) đã tồn tại hoặc quyền truy cập.');
    }
  },

  updateBranch: async (branchId, payload) => {
    try {
      const res = await opsDirectorApi.updateBranch(branchId, {
        code: payload.code,
        name: payload.name,
        address: payload.address,
        city: payload.city,
        phone: payload.phone,
        status: payload.status,
        managerPhone: payload.managerId ?? undefined,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật chi nhánh thất bại.');
        return;
      }
      await get().fetchBranches();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật chi nhánh.');
    }
  },

  toggleBranchStatus: async (branchId) => {
    try {
      const res = await opsDirectorApi.toggleBranchStatus(branchId);
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không đổi được trạng thái.');
        return;
      }
      await get().fetchBranches();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi đổi trạng thái chi nhánh.');
    }
  },

  assignBranchManager: async (branchId, managerPhone) => {
    try {
      const res = await opsDirectorApi.assignBranchManager(branchId, managerPhone ? managerPhone : '');
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Gán quản lý thất bại.');
        return;
      }
      await get().fetchBranches();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi gán quản lý.');
    }
  },

  addMenuItem: async (payload) => {
    try {
      const res = await opsDirectorApi.createMasterMenuItem({
        sku: payload.sku,
        name: payload.name,
        category: payload.category,
        description: payload.description,
        basePrice: payload.basePrice,
        image: payload.image,
        status: payload.status,
        taxRate: payload.taxRate,
        serviceFeeRate: payload.serviceFeeRate,
        availableBranches: payload.availableBranches,
        isCombo: payload.isCombo,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không tạo được món.');
        return;
      }
      await get().fetchMasterMenu();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi tạo món master.');
    }
  },

  updateMenuItem: async (itemId, payload) => {
    const id = Number(itemId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.updateMasterMenuItem(id, {
        name: payload.name,
        category: payload.category,
        description: payload.description,
        basePrice: payload.basePrice ?? null,
        image: payload.image ?? null,
        status: payload.status ?? null,
        taxRate: payload.taxRate ?? null,
        serviceFeeRate: payload.serviceFeeRate ?? null,
        availableBranches: payload.availableBranches ?? null,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật món thất bại.');
        return;
      }
      await get().fetchMasterMenu();
      await get().fetchOperationsCatalog();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật món.');
    }
  },

  deleteOrDeactivateMenuItem: async (itemId) => {
    const id = Number(itemId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.deleteMasterMenuItem(id);
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không ngưng bán được món.');
        return;
      }
      await get().fetchMasterMenu();
      await get().fetchOperationsCatalog();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi ngưng bán món.');
    }
  },

  updateMenuPrice: async (itemId, basePrice) => {
    const id = Number(itemId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.updateMenuPrice(id, basePrice);
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật giá thất bại.');
        return;
      }
      await get().fetchMasterMenu();
      await get().fetchOperationsCatalog();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật giá.');
    }
  },

  addCombo: async (payload) => {
    try {
      const res = await opsDirectorApi.createChainCombo({
        name: payload.name,
        description: payload.description,
        comboPrice: payload.comboPrice,
        status: payload.status,
        imagePath: payload.image,
        masterMenuItemIDs: payload.itemIds.map((x) => Number(x)).filter((n) => !Number.isNaN(n)),
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không tạo được combo.');
        return false;
      }
      await get().fetchOperationsCatalog();
      await get().fetchMasterMenu();
      return true;
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi tạo combo.');
      return false;
    }
  },

  updateCombo: async (comboId, payload) => {
    const id = Number(comboId);
    if (Number.isNaN(id)) return;
    try {
      const body: Parameters<typeof opsDirectorApi.updateChainCombo>[1] = {};
      if (payload.name !== undefined) body.name = payload.name;
      if (payload.description !== undefined) body.description = payload.description;
      if (payload.comboPrice !== undefined) body.comboPrice = payload.comboPrice;
      if (payload.status !== undefined) body.status = payload.status;
      if (payload.image !== undefined) body.imagePath = payload.image;
      if (payload.itemIds !== undefined) {
        body.masterMenuItemIDs = payload.itemIds.map((x) => Number(x)).filter((n) => !Number.isNaN(n));
      }
      const res = await opsDirectorApi.updateChainCombo(id, body);
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật combo thất bại.');
        return;
      }
      await get().fetchOperationsCatalog();
      await get().fetchMasterMenu();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật combo.');
    }
  },

  deleteCombo: async (comboId) => {
    const id = Number(comboId);
    if (Number.isNaN(id)) return false;
    try {
      const res = await opsDirectorApi.deleteChainCombo(id);
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Xóa combo thất bại.');
        return false;
      }
      await get().fetchOperationsCatalog();
      await get().fetchMasterMenu();
      return true;
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi xóa combo.');
      return false;
    }
  },

  syncMenuToBranches: async () => {
    try {
      const res = await opsDirectorApi.syncMenuToBranches();
      const o = (res.data ?? {}) as Record<string, unknown>;
      const success = Boolean(o.success ?? o.Success);
      const message = String(o.message ?? o.Message ?? '');
      const syncedCount = Number(o.syncedCount ?? o.SyncedCount ?? 0);
      const syncedAt = o.syncedAt ?? o.SyncedAt;

      if (!success) {
        window.alert(message || 'Đồng bộ thất bại.');
        return;
      }

      set((state) => ({
        menuSync: {
          status: 'synced',
          lastSyncedAt: syncedAt ? String(syncedAt) : new Date().toISOString(),
          affectedBranches: syncedCount || state.branches.filter((b) => b.status === 'active').length,
        },
      }));
      await get().fetchMasterMenu();
      window.alert(message || 'Đã đồng bộ master menu.');
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi đồng bộ menu.');
    }
  },

  addIngredient: async (payload) => {
    try {
      const supplierID = payload.defaultSupplierId ? Number(payload.defaultSupplierId) : null;
      const res = await opsDirectorApi.createIngredient({
        name: payload.name.trim(),
        unit: payload.unit.trim(),
        supplier: '',
        supplierID: supplierID && !Number.isNaN(supplierID) ? supplierID : null,
        unitCost: 0,
        minStockLevel: payload.safetyStock,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không thêm được nguyên liệu.');
        return false;
      }
      await get().fetchSupplyData();
      return true;
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi thêm nguyên liệu.');
      return false;
    }
  },

  updateIngredient: async (ingredientId, payload) => {
    const id = Number(ingredientId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.updateIngredient(id, {
        name: payload.name,
        unit: payload.unit,
        supplierID: payload.defaultSupplierId !== undefined
          ? (payload.defaultSupplierId ? Number(payload.defaultSupplierId) : null)
          : undefined,
        status: payload.status,
        minStockLevel: payload.safetyStock ?? null,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật nguyên liệu thất bại.');
        return;
      }
      await get().fetchSupplyData();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật nguyên liệu.');
    }
  },

  addSupplier: async (payload) => {
    try {
      const res = await opsDirectorApi.createSupplier({
        code: payload.code ?? null,
        name: payload.name.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        address: payload.address.trim(),
        rating: payload.rating,
        status: payload.status,
        leadTimeDays: payload.leadTimeDays,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không tạo được nhà cung cấp.');
        return false;
      }
      await get().fetchOperationsCatalog();
      return true;
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi tạo nhà cung cấp.');
      return false;
    }
  },

  updateSupplier: async (supplierId, payload) => {
    const id = Number(supplierId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.updateSupplier(id, {
        code: payload.code ?? undefined,
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        address: payload.address,
        rating: payload.rating ?? null,
        status: payload.status,
        leadTimeDays: payload.leadTimeDays ?? null,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật NCC thất bại.');
        return;
      }
      await get().fetchOperationsCatalog();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật nhà cung cấp.');
    }
  },

  addBomItem: async (payload) => {
    try {
      const res = await opsDirectorApi.createBomLine({
        masterMenuItemID: Number(payload.productId),
        ingredientID: Number(payload.ingredientId),
        quantity: payload.quantity,
        unit: payload.unit,
        wastageRate: payload.wastageRate,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không thêm được BOM.');
        return false;
      }
      await get().fetchOperationsCatalog();
      return true;
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi thêm BOM.');
      return false;
    }
  },

  updateBomItem: async (bomId, payload) => {
    const id = Number(bomId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.updateBomLine(id, {
        quantity: payload.quantity ?? null,
        unit: payload.unit ?? null,
        wastageRate: payload.wastageRate ?? null,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật BOM thất bại.');
        return;
      }
      await get().fetchOperationsCatalog();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật BOM.');
    }
  },

  approveImportRequest: async (requestId, approvedBy) => {
    const id = Number(requestId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.approveImportRequest(id, approvedBy);
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Duyệt yêu cầu thất bại.');
        return;
      }
      await get().fetchSupplyData();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi duyệt yêu cầu.');
    }
  },

  rejectImportRequest: async (requestId, approvedBy) => {
    const id = Number(requestId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.rejectImportRequest(id, approvedBy);
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Từ chối yêu cầu thất bại.');
        return;
      }
      await get().fetchSupplyData();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi từ chối yêu cầu.');
    }
  },

  createTransferRequest: async (payload) => {
    const ingredientID = Number(payload.ingredientId);
    if (Number.isNaN(ingredientID)) {
      window.alert('Nguyên liệu không hợp lệ.');
      return false;
    }
    try {
      const res = await opsDirectorApi.createTransferRequest({
        fromBranchID: payload.fromBranchId,
        toBranchID: payload.toBranchId,
        ingredientID,
        quantity: payload.quantity,
        scheduledDate: `${payload.scheduledDate}T09:00:00`,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Tạo lịch điều phối thất bại.');
        return false;
      }
      await get().fetchSupplyData();
      window.alert('Đã tạo lịch điều phối nguyên liệu.');
      return true;
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi tạo lịch điều phối.');
      return false;
    }
  },

  updateRolePolicy: async (policyId, payload) => {
    const id = Number(policyId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.updateRolePolicy(id, {
        description: payload.description ?? null,
        permissions: payload.permissions ?? null,
        status: payload.status ?? null,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật phân quyền thất bại.');
        return;
      }
      await get().fetchOperationsCatalog();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật phân quyền.');
    }
  },

  updatePricingPolicy: async (policyId, payload) => {
    const id = Number(policyId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.updatePricingPolicy(id, {
        taxRate: payload.taxRate ?? null,
        serviceFeeRate: payload.serviceFeeRate ?? null,
        effectiveFrom: payload.effectiveFrom ?? null,
        status: payload.status ?? null,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật chính sách giá thất bại.');
        return;
      }
      await get().fetchOperationsCatalog();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật chính sách giá.');
    }
  },

  updateProcessPolicy: async (policyId, payload) => {
    const id = Number(policyId);
    if (Number.isNaN(id)) return;
    try {
      const res = await opsDirectorApi.updateProcessPolicy(id, {
        name: payload.name ?? null,
        description: payload.description ?? null,
        version: payload.version ?? null,
        status: payload.status ?? null,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Cập nhật quy trình thất bại.');
        return;
      }
      await get().fetchOperationsCatalog();
    } catch (error) {
      console.error(error);
      window.alert('Lỗi khi cập nhật quy trình.');
    }
  },

  fetchCategories: async () => {
    try {
      const res = await opsDirectorApi.getCategories();
      const raw = Array.isArray(res.data) ? res.data : [];
      const mapped = raw.map((row: any) => ({
        id: String(row.categoryID ?? row.categoryId ?? row.id ?? row.ID ?? ''),
        categoryName: String(row.categoryName ?? row.CategoryName ?? '')
      }));
      set({ categories: mapped });
    } catch (error) {
      console.warn('Không tải được danh sách danh mục:', error);
    }
  },

  addCategory: async (categoryName) => {
    try {
      const res = await opsDirectorApi.createCategory({ categoryName });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không tạo được danh mục.');
        return false;
      }
      await get().fetchCategories();
      return true;
    } catch (error: any) {
      console.error(error);
      window.alert(error.response?.data?.message || 'Lỗi khi tạo danh mục.');
      return false;
    }
  },

  updateCategory: async (id, categoryName) => {
    const numId = Number(id);
    if (Number.isNaN(numId)) return false;
    try {
      const res = await opsDirectorApi.updateCategory(numId, { categoryName });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không sửa được danh mục.');
        return false;
      }
      await get().fetchCategories();
      return true;
    } catch (error: any) {
      console.error(error);
      window.alert(error.response?.data?.message || 'Lỗi khi sửa danh mục.');
      return false;
    }
  },

  deleteCategory: async (id) => {
    const numId = Number(id);
    if (Number.isNaN(numId)) return false;
    try {
      const res = await opsDirectorApi.deleteCategory(numId);
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không xóa được danh mục.');
        return false;
      }
      await get().fetchCategories();
      return true;
    } catch (error: any) {
      console.error(error);
      window.alert(error.response?.data?.message || 'Lỗi khi xóa danh mục. Danh mục này có thể đang chứa món ăn.');
      return false;
    }
  },

  fetchPromotions: async () => {
    try {
      const res = await opsDirectorApi.getPromotions();
      const raw = Array.isArray(res.data) ? res.data : [];
      set({ promotions: raw.map(mapPromotionDto) });
    } catch (error) {
      console.warn('Không tải được danh sách khuyến mãi:', error);
    }
  },

  createPromotion: async (payload) => {
    try {
      const res = await opsDirectorApi.createPromotion({
        title: payload.title,
        code: payload.code.trim().toUpperCase(),
        applicableChannel: payload.applicableChannel,
        description: payload.description,
        discountType: payload.discountType,
        discountValue: payload.discountValue,
        minSubtotal: payload.minSubtotal,
        startDate: payload.startDate ? `${payload.startDate}T00:00:00` : undefined,
        endDate: payload.endDate ? `${payload.endDate}T23:59:59` : undefined,
      });
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không tạo được khuyến mãi.');
        return false;
      }
      await get().fetchPromotions();
      return true;
    } catch (error: any) {
      console.error(error);
      window.alert(error.response?.data?.message || 'Lỗi khi tạo khuyến mãi.');
      return false;
    }
  },

  togglePromotion: async (id) => {
    try {
      const res = await opsDirectorApi.togglePromotion(Number(id));
      const result = parseServiceResult(res.data);
      if (!result.success) {
        window.alert(result.message || 'Không thay đổi được trạng thái.');
        return;
      }
      await get().fetchPromotions();
    } catch (error: any) {
      console.error(error);
      window.alert(error.response?.data?.message || 'Lỗi khi thay đổi trạng thái khuyến mãi.');
    }
  },
}));
