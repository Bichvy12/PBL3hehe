/* ============================================================
   Store Manager — Zustand store (API-backed)
   Giai đoạn 4: bỏ mock → gọi API thật
   ============================================================ */
import { create } from 'zustand';
import { storeManagerApi } from '../api/storeManagerApi';
const managedBranch = {
  id: 'branch-hai-chau',
  name: 'VNL FastFood - Hải Châu',
  address: '12 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',
  hotline: '0236 3888 999',
};
import { getStaffSession } from '../session';
import type {
  ApiBranchMenuItem,
  ApiTopDish,
  BranchCustomer,
  BranchEmployee,
  BranchMenuItemState,
  BranchOrder,
  BranchOrderStatus,
  CustomerFeedback,
  DishSaleStat,
  ImportRequest,
  InventoryItem,
  InventoryStatus,
  RevenueData,
  TransferRequest,
} from '../types';

/* ── helpers ──────────────────────────────────────────────── */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseResult<T>(data: any): T | null {
  if (!data) return null;
  if (typeof data === 'object' && 'ok' in data) return (data.data ?? null) as T;
  return data as T;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseResultArray<T>(data: any): T[] {
  const result = parseResult<T[]>(data);
  return Array.isArray(result) ? result : [];
}

/* ── mappers ──────────────────────────────────────────────── */

function mapRoleName(roleName: string): BranchEmployee['role'] {
  const l = (roleName ?? '').toLowerCase();
  if (l.includes('quản lý') || l.includes('manager') || l.includes('store')) return 'Quản lý';
  if (l.includes('cashier') || l.includes('thu ngân')) return 'Thu ngân';
  if (l.includes('chef') || l.includes('bếp') || l.includes('kitchen')) return 'Bếp';
  if (l.includes('delivery') || l.includes('giao')) return 'Giao hàng';
  return 'Phục vụ';
}

function roleNameToId(role: BranchEmployee['role']): number {
  if (role === 'Quản lý') return 1;
  if (role === 'Thu ngân') return 2;
  if (role === 'Bếp') return 4;
  if (role === 'Giao hàng') return 3;
  return 3; // Phục vụ
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapEmployee(raw: any): BranchEmployee {
  return {
    id: String(raw.userID ?? raw.userId ?? raw.id ?? raw.phoneNumber ?? raw.phone ?? ''),
    branchId: raw.storeID ?? raw.storeId ?? raw.branchId ?? '',
    fullName: raw.fullName ?? '',
    phone: raw.phoneNumber ?? raw.phone ?? '',
    email: raw.email ?? '',
    address: raw.address ?? '',
    dateOfBirth: raw.dateOfBirth ?? raw.birthDate ?? '',
    citizenId: raw.citizenID ?? raw.citizenId ?? '',
    gender: raw.gender ?? 'Khác',
    username: raw.username || (raw.hasAccount ? (raw.phoneNumber ?? raw.phone ?? '') : ''),
    password: '',
    role: mapRoleName(raw.roleName ?? raw.role ?? ''),
    status: raw.isActive === false ? 'locked' : 'active',
  };
}

function mapOrderStatus(status: string): BranchOrderStatus {
  const s = (status ?? '').toLowerCase();
  if (s === 'pending' || s === 'new') return 'new';
  if (s === 'preparing') return 'preparing';
  if (s === 'ready') return 'ready';
  if (s === 'delivering') return 'delivering';
  if (s === 'completed') return 'completed';
  if (s === 'cancelled' || s === 'canceled') return 'cancelled';
  return 'new';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapOrder(raw: any): BranchOrder {
  const id = raw.orderID ?? raw.orderId ?? raw.id ?? '';
  return {
    id: String(id),
    branchId: raw.storeID ?? raw.storeId ?? '',
    code: `#${id}`,
    customerName: raw.customerName ?? raw.customer?.fullName ?? 'Khách lẻ',
    orderDate: (raw.createdAt ?? '').slice(0, 10),
    createdAt: raw.createdAt ?? '',
    handledBy: raw.cashierName ?? raw.handledBy ?? '',
    type: raw.type ?? 'Tại quầy',
    status: mapOrderStatus(raw.status),
    items: (raw.orderItems ?? raw.items ?? []).map((item: any) => ({
      name: item.dishName ?? item.dish?.dishName ?? item.name ?? '',
      quantity: item.quantity ?? 0,
      price: item.unitPrice ?? item.price ?? 0,
    })),
    subtotal: raw.totalAmount ?? raw.subtotal ?? 0,
    discount: raw.discount ?? 0,
    total: raw.finalAmount ?? raw.total ?? raw.totalAmount ?? 0,
    note: raw.note ?? undefined,
  };
}

function computeInventoryStatus(qty: number, min: number): InventoryStatus {
  if (qty <= 0) return 'out';
  if (qty <= min) return 'low';
  return 'safe';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapInventoryItem(raw: any): InventoryItem {
  const qty = raw.currentStock ?? raw.quantity ?? 0;
  const min = raw.minStock ?? raw.warningThreshold ?? 0;
  return {
    id: String(raw.ingredientID ?? raw.ingredientId ?? raw.id ?? ''),
    branchId: raw.branchID ?? raw.branchId ?? '',
    name: raw.name ?? '',
    quantity: qty,
    unit: raw.unit ?? '',
    warningThreshold: min,
    status: computeInventoryStatus(qty, min),
    updatedAt: raw.updatedAt ?? '',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapImportRequest(raw: any): ImportRequest {
  return {
    id: String(raw.importRequestID ?? raw.importRequestId ?? raw.id ?? ''),
    branchId: raw.branchID ?? raw.branchId ?? '',
    ingredientName: raw.ingredientName ?? raw.ingredient?.name ?? '',
    quantity: raw.quantity ?? 0,
    unit: raw.unit ?? raw.ingredient?.unit ?? '',
    reason: raw.note ?? raw.reason ?? '',
    status: ((raw.status ?? 'pending') as string).toLowerCase() as ImportRequest['status'],
    createdAt: raw.requestedAt ?? raw.createdAt ?? '',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTransferRequest(raw: any): TransferRequest {
  return {
    id: String(raw.transferRequestID ?? raw.transferRequestId ?? raw.id ?? ''),
    fromBranchId: raw.fromBranchID ?? raw.fromBranchId ?? '',
    fromBranchName: raw.fromBranchName ?? '',
    toBranchId: raw.toBranchID ?? raw.toBranchId ?? '',
    toBranchName: raw.toBranchName ?? '',
    ingredientName: raw.ingredientName ?? '',
    quantity: raw.quantity ?? 0,
    unit: raw.unit ?? '',
    status: (raw.status ?? 'scheduled').toLowerCase() as TransferRequest['status'],
    scheduledDate: raw.scheduledDate ?? '',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBranchMenuItem(raw: any): ApiBranchMenuItem {
  return {
    masterMenuItemId: raw.masterMenuItemID ?? raw.masterMenuItemId ?? 0,
    dishId: raw.dishID ?? raw.dishId ?? 0,
    dishName: raw.dishName ?? raw.dish?.dishName ?? '',
    price: raw.price ?? raw.dish?.price ?? 0,
    categoryName: raw.categoryName ?? raw.category?.categoryName ?? '',
    image: raw.image ?? raw.dish?.image ?? null,
    isActiveGlobal: raw.isActiveGlobal ?? raw.isActive ?? true,
    isActiveAtBranch: raw.isActiveAtBranch ?? true,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCustomer(raw: any): BranchCustomer {
  return {
    id: String(raw.id ?? ''),
    branchId: raw.branchId ?? '',
    fullName: raw.fullName ?? '',
    email: raw.email ?? '',
    phone: raw.phone ?? '',
    hasOnlineAccount: raw.hasOnlineAccount ?? false,
    loyaltyPoints: raw.loyaltyPoints ?? 0,
    lastOrderAt: raw.lastOrderAt ?? '',
  };
}

/* ── state interface ──────────────────────────────────────── */

interface StoreManagerState {
  /* data */
  branch: typeof managedBranch;
  selectedBranchId: string | null;
  selectedBranchName: string | null;
  setSelectedBranch: (branchId: string, branchName: string) => void;
  employees: BranchEmployee[];
  orders: BranchOrder[];
  menuStates: BranchMenuItemState[];        // backward-compat (derived from branchMenuItems)
  branchMenuItems: ApiBranchMenuItem[];      // API branch menu
  dishStats: DishSaleStat[];                 // backward-compat (derived from topDishes)
  revenueData: RevenueData | null;
  topDishes: ApiTopDish[];
  inventory: InventoryItem[];
  importRequests: ImportRequest[];
  transferRequests: TransferRequest[];
  customers: BranchCustomer[];               // mock — no API
  feedbacks: CustomerFeedback[];             // mock — no API

  /* loading */
  loading: {
    employees: boolean;
    orders: boolean;
    menu: boolean;
    analytics: boolean;
    inventory: boolean;
    importRequests: boolean;
  };

  /* employee actions */
  addEmployee: (payload: Omit<BranchEmployee, 'id' | 'branchId' | 'status'>, createAccountNow?: boolean) => Promise<boolean>;
  updateEmployee: (employeeId: string, payload: Partial<BranchEmployee>) => Promise<boolean>;
  toggleEmployeeLock: (employeeId: string) => Promise<boolean>;

  /* order actions */
  cancelOrder: (orderId: string) => Promise<boolean>;

  /* menu actions */
  toggleMenuEnabled: (idOrProductId: string) => Promise<boolean>;
  setMenuStockStatus: (productId: string, stockStatus: BranchMenuItemState['stockStatus']) => void;

  /* inventory actions */
  createImportRequest: (payload: { ingredientName: string; quantity: number; unit: string; reason: string }) => Promise<boolean>;
  createImportRequestsBatch: (requests: { ingredientId: number; quantity: number; note?: string }[]) => Promise<boolean>;
  reportInventoryIssue: (itemId: string, status: InventoryStatus) => Promise<boolean>;
  confirmImportRequestReceived: (requestId: string) => Promise<boolean>;
  dispatchTransfer: (id: string) => Promise<boolean>;
  receiveTransfer: (id: string) => Promise<boolean>;

  /* feedback */
  updateFeedbackStatus: (feedbackId: string, status: CustomerFeedback['status']) => Promise<boolean>;

  /* fetch */
  fetchEmployees: (branchId?: string) => Promise<void>;
  fetchOrders: () => Promise<void>;
  fetchBranchMenu: () => Promise<void>;
  fetchInventory: () => Promise<void>;
  fetchImportRequests: () => Promise<void>;
  fetchTransferRequests: () => Promise<void>;
  fetchAnalytics: (from: string, to: string) => Promise<void>;
  fetchCustomers: () => Promise<void>;
  fetchFeedbacks: () => Promise<void>;
  hydrateFromApi: () => Promise<void>;
}

/* ── store ─────────────────────────────────────────────────── */

function getBranchId(): string {
  const selectedId = useStoreManagerStore.getState?.().selectedBranchId;
  if (selectedId) return selectedId;
  const storedId = localStorage.getItem('vnl_selected_branch_id');
  if (storedId) return storedId;
  return getStaffSession()?.branchId ?? managedBranch.id;
}

export const useStoreManagerStore = create<StoreManagerState>((set, get) => ({
  /* initial data — empty (populated via hydrateFromApi) */
  branch: (() => {
    const s = getStaffSession();
    const storedId = localStorage.getItem('vnl_selected_branch_id');
    const storedName = localStorage.getItem('vnl_selected_branch_name');
    if (s?.role === 'OPERATIONS_DIRECTOR' && storedId && storedName) {
      return { id: storedId, name: storedName, address: '', hotline: '' };
    }
    return s
      ? { id: s.branchId, name: s.branchName, address: '', hotline: '' }
      : managedBranch;
  })(),
  selectedBranchId: localStorage.getItem('vnl_selected_branch_id'),
  selectedBranchName: localStorage.getItem('vnl_selected_branch_name'),
  setSelectedBranch: (branchId, branchName) => {
    localStorage.setItem('vnl_selected_branch_id', branchId);
    localStorage.setItem('vnl_selected_branch_name', branchName);
    set({
      selectedBranchId: branchId,
      selectedBranchName: branchName,
      branch: { id: branchId, name: branchName, address: '', hotline: '' }
    });
    void get().hydrateFromApi();
  },
  employees: [],
  orders: [],
  menuStates: [],
  branchMenuItems: [],
  dishStats: [],
  revenueData: null,
  topDishes: [],
  inventory: [],
  importRequests: [],
  transferRequests: [],
  customers: [],
  feedbacks: [],

  loading: {
    employees: false,
    orders: false,
    menu: false,
    analytics: false,
    inventory: false,
    importRequests: false,
  },

  /* ── fetch actions ──────────────────────────────────────── */

  fetchEmployees: async (branchId?: string) => {
    set((s) => ({ loading: { ...s.loading, employees: true } }));
    try {
      const bid = branchId ?? getBranchId();
      const { data } = await storeManagerApi.getEmployees(bid);
      const arr = parseResultArray(data);
      set({ employees: arr.map(mapEmployee) });
    } catch (err) {
      console.warn('[StoreManager] fetchEmployees error', err);
    } finally {
      set((s) => ({ loading: { ...s.loading, employees: false } }));
    }
  },

  fetchOrders: async () => {
    set((s) => ({ loading: { ...s.loading, orders: true } }));
    try {
      const { data } = await storeManagerApi.getOrders();
      const arr = parseResultArray(data);
      set({ orders: arr.map(mapOrder) });
    } catch (err) {
      console.warn('[StoreManager] fetchOrders error', err);
    } finally {
      set((s) => ({ loading: { ...s.loading, orders: false } }));
    }
  },

  fetchBranchMenu: async () => {
    set((s) => ({ loading: { ...s.loading, menu: true } }));
    try {
      const { data } = await storeManagerApi.getBranchMenu();
      const arr = parseResultArray(data);
      const items = arr.map(mapBranchMenuItem);
      // Also build legacy menuStates for backward compat
      const states: BranchMenuItemState[] = items.map((m) => ({
        productId: String(m.dishId),
        branchId: getBranchId(),
        enabled: m.isActiveAtBranch,
        stockStatus: 'available' as const,
        updatedAt: new Date().toISOString(),
      }));
      set({ branchMenuItems: items, menuStates: states });
    } catch (err) {
      console.warn('[StoreManager] fetchBranchMenu error', err);
    } finally {
      set((s) => ({ loading: { ...s.loading, menu: false } }));
    }
  },

  fetchInventory: async () => {
    set((s) => ({ loading: { ...s.loading, inventory: true } }));
    try {
      const { data } = await storeManagerApi.getInventory();
      const arr = parseResultArray(data);
      set({ inventory: arr.map(mapInventoryItem) });
    } catch (err) {
      console.warn('[StoreManager] fetchInventory error', err);
    } finally {
      set((s) => ({ loading: { ...s.loading, inventory: false } }));
    }
  },

  fetchImportRequests: async () => {
    set((s) => ({ loading: { ...s.loading, importRequests: true } }));
    try {
      const { data } = await storeManagerApi.getImportRequests();
      const arr = parseResultArray(data);
      set({ importRequests: arr.map(mapImportRequest) });
    } catch (err) {
      console.warn('[StoreManager] fetchImportRequests error', err);
    } finally {
      set((s) => ({ loading: { ...s.loading, importRequests: false } }));
    }
  },

  fetchTransferRequests: async () => {
    try {
      const { data } = await storeManagerApi.getTransferRequests();
      const arr = parseResultArray(data);
      set({ transferRequests: arr.map(mapTransferRequest) });
    } catch (err) {
      console.warn('[StoreManager] fetchTransferRequests error', err);
    }
  },

  fetchAnalytics: async (from: string, to: string) => {
    set((s) => ({ loading: { ...s.loading, analytics: true } }));
    try {
      const [revRes, topRes] = await Promise.allSettled([
        storeManagerApi.getRevenue(from, to),
        storeManagerApi.getTopDishes(from, to),
      ]);

      if (revRes.status === 'fulfilled') {
        const rev = parseResult<RevenueData>(revRes.value.data);
        set({ revenueData: rev });
      }

      if (topRes.status === 'fulfilled') {
        const arr = parseResultArray<ApiTopDish>(topRes.value.data);
        set({ topDishes: arr });
        // Build legacy dishStats for backward compat (dashboard top dishes)
        const stats: DishSaleStat[] = arr.map((d) => ({
          productId: String(d.dishId),
          branchId: getBranchId(),
          dishName: d.dishName,
          period: 'day' as const,
          quantitySold: d.totalQuantity,
          revenue: d.totalRevenue,
        }));
        set({ dishStats: stats });
      }
    } catch (err) {
      console.warn('[StoreManager] fetchAnalytics error', err);
    } finally {
      set((s) => ({ loading: { ...s.loading, analytics: false } }));
    }
  },

  fetchCustomers: async () => {
    try {
      const { data } = await storeManagerApi.getCustomers();
      const arr = parseResultArray(data);
      set({ customers: arr.map(mapCustomer) });
    } catch (err) {
      console.warn('[StoreManager] fetchCustomers error', err);
    }
  },

  fetchFeedbacks: async () => {
    try {
      const { data } = await storeManagerApi.getFeedbacks();
      const arr = parseResultArray(data);
      set({ feedbacks: arr.map((f: any) => ({
        id: String(f.customerFeedbackID ?? f.id ?? ''),
        branchId: f.branchID ?? f.branchId ?? '',
        customerName: f.customerName ?? '',
        rating: Number(f.rating ?? 5) as CustomerFeedback['rating'],
        content: f.content ?? '',
        status: (f.status ?? 'new') as CustomerFeedback['status'],
        createdAt: f.createdAt ?? '',
      })) });
    } catch (err) {
      console.warn('[StoreManager] fetchFeedbacks error', err);
    }
  },

  hydrateFromApi: async () => {
    const s = getStaffSession();
    if (s && !get().selectedBranchId) {
      set({
        branch: { id: s.branchId, name: s.branchName, address: '', hotline: '' }
      });
    }

    const store = get();
    const today = new Date();
    const from = new Date(today);
    from.setDate(from.getDate() - 30);
    const toStr = today.toISOString().slice(0, 10);
    const fromStr = from.toISOString().slice(0, 10);

    await Promise.allSettled([
      store.fetchEmployees(),
      store.fetchOrders(),
      store.fetchBranchMenu(),
      store.fetchInventory(),
      store.fetchImportRequests(),
      store.fetchTransferRequests(),
      store.fetchAnalytics(fromStr, toStr),
      store.fetchCustomers(),
      store.fetchFeedbacks(),
    ]);
  },

  /* ── employee actions ───────────────────────────────────── */

  addEmployee: async (payload, createAccountNow) => {
    try {
      const bid = getBranchId();
      const res = await storeManagerApi.createEmployee({
        fullName: payload.fullName,
        phoneNumber: payload.phone,
        email: payload.email,
        address: payload.address || '',
        birthDate: payload.dateOfBirth || new Date().toISOString().slice(0, 10),
        citizenID: payload.citizenId || '',
        gender: payload.gender || 'Khác',
        roleID: roleNameToId(payload.role),
        storeID: bid,
        createAccountNow: createAccountNow ?? false,
      });
      if (res.data?.ok !== false) {
        await get().fetchEmployees();
        return true;
      }
    } catch (err) {
      console.warn('[StoreManager] addEmployee error', err);
    }
    return false;
  },

  updateEmployee: async (employeeId, payload) => {
    try {
      if (!employeeId) return false;
      const existing = get().employees.find((e) => e.id === employeeId);
      if (!existing) return false;

      const body: Record<string, unknown> = {
        fullName: payload.fullName !== undefined ? payload.fullName : existing.fullName,
        birthDate: payload.dateOfBirth !== undefined ? payload.dateOfBirth : existing.dateOfBirth,
        address: payload.address !== undefined ? payload.address : existing.address,
        roleID: roleNameToId(payload.role || existing.role),
        storeID: getBranchId(),
        citizenID: payload.citizenId !== undefined ? payload.citizenId : existing.citizenId,
        gender: payload.gender !== undefined ? payload.gender : existing.gender,
        email: payload.email !== undefined ? payload.email : existing.email,
      };
      if (payload.password) {
        body.password = payload.password;
      }

      const res = await storeManagerApi.updateEmployee(employeeId, body);
      if (res.data?.ok !== false) {
        await get().fetchEmployees();
        return true;
      }
    } catch (err) {
      console.warn('[StoreManager] updateEmployee error, falling back to local update', err);
      set((s) => ({
        employees: s.employees.map((e) => (e.id === employeeId ? { ...e, ...payload } : e)),
      }));
      return true;
    }
    return false;
  },

  toggleEmployeeLock: async (employeeId) => {
    const emp = get().employees.find((e) => e.id === employeeId);
    if (!emp) return false;

    try {
      if (emp.status === 'active') {
        // lock -> soft delete
        await storeManagerApi.deleteEmployee(employeeId);
      } else {
        // unlock -> re-activate via update
        await storeManagerApi.updateEmployee(employeeId, { isActive: true });
      }
      await get().fetchEmployees();
      return true;
    } catch (err) {
      console.warn('[StoreManager] toggleEmployeeLock error, falling back to local toggle', err);
      set((s) => ({
        employees: s.employees.map((e) =>
          e.id === employeeId ? { ...e, status: e.status === 'active' ? 'locked' : 'active' } : e,
        ),
      }));
      return true;
    }
  },

  /* ── order actions ──────────────────────────────────────── */

  cancelOrder: async (orderId) => {
    try {
      const numId = Number(orderId);
      if (isNaN(numId)) {
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId && o.status !== 'completed' ? { ...o, status: 'cancelled' } : o,
          ),
        }));
        return true;
      }
      const res = await storeManagerApi.updateOrderStatus(numId, 'cancelled');
      if (res.data?.ok !== false) {
        await get().fetchOrders();
        return true;
      }
    } catch (err) {
      console.warn('[StoreManager] cancelOrder error', err);
    }
    return false;
  },

  /* ── menu actions ───────────────────────────────────────── */

  toggleMenuEnabled: async (idOrProductId) => {
    // Try to find in branchMenuItems by masterMenuItemId
    const item = get().branchMenuItems.find(
      (m) => String(m.masterMenuItemId) === idOrProductId || String(m.dishId) === idOrProductId,
    );
    if (item) {
      try {
        const res = await storeManagerApi.toggleBranchMenuItem(item.masterMenuItemId);
        if (res.data?.ok !== false) {
          await get().fetchBranchMenu();
          return true;
        }
      } catch (err) {
        console.warn('[StoreManager] toggleMenuEnabled error', err);
      }
      return false;
    }
    // legacy local toggle
    set((s) => ({
      menuStates: s.menuStates.map((m) =>
        m.productId === idOrProductId ? { ...m, enabled: !m.enabled, updatedAt: new Date().toISOString() } : m,
      ),
    }));
    return true;
  },

  setMenuStockStatus: (productId, stockStatus) => {
    set((s) => ({
      menuStates: s.menuStates.map((m) =>
        m.productId === productId ? { ...m, stockStatus, updatedAt: new Date().toISOString() } : m,
      ),
    }));
  },

  /* ── inventory actions ──────────────────────────────────── */

  createImportRequest: async (payload) => {
    // Find ingredientId from inventory by name
    const inv = get().inventory.find((i) => i.name === payload.ingredientName);
    const ingredientId = inv ? Number(inv.id) : 0;

    if (ingredientId) {
      try {
        const res = await storeManagerApi.createImportRequest({
          ingredientId,
          quantity: payload.quantity,
          note: payload.reason,
        });
        if (res.data?.ok !== false) {
          await get().fetchImportRequests();
          return true;
        }
      } catch (err) {
        console.warn('[StoreManager] createImportRequest error', err);
      }
    }

    // Fallback: add locally
    set((s) => ({
      importRequests: [
        {
          id: `req-${Date.now()}`,
          branchId: getBranchId(),
          ingredientName: payload.ingredientName,
          quantity: payload.quantity,
          unit: payload.unit,
          reason: payload.reason,
          status: 'pending',
          createdAt: new Date().toISOString(),
        },
        ...s.importRequests,
      ],
    }));
    return true;
  },

  createImportRequestsBatch: async (requests) => {
    try {
      const res = await storeManagerApi.createImportRequestsBatch(requests);
      if (res.data?.success !== false) {
        await get().fetchImportRequests();
        return true;
      }
    } catch (err) {
      console.warn('[StoreManager] createImportRequestsBatch error', err);
    }

    // Fallback: add locally if API fails
    const newRequests = requests.map((payload, index) => {
      const inv = get().inventory.find((i) => Number(i.id) === payload.ingredientId);
      const name = inv ? inv.name : `Ingredient #${payload.ingredientId}`;
      const unit = inv ? inv.unit : 'kg';
      return {
        id: `req-${Date.now()}-${index}`,
        branchId: getBranchId(),
        ingredientName: name,
        quantity: payload.quantity,
        unit: unit,
        reason: payload.note ?? '',
        status: 'pending' as const,
        createdAt: new Date().toISOString(),
      };
    });
    set((s) => ({
      importRequests: [...newRequests, ...s.importRequests],
    }));
    return true;
  },

  reportInventoryIssue: async (itemId, status) => {
    const numId = Number(itemId);
    if (!isNaN(numId) && (status === 'out' || status === 'low')) {
      try {
        const inv = get().inventory.find((i) => i.id === itemId);
        const newStock = status === 'out' ? 0 : Math.max(0, (inv?.warningThreshold ?? 1) - 1);
        const res = await storeManagerApi.updateInventory(numId, newStock);
        if (res.data?.ok !== false) {
          await get().fetchInventory();
          return true;
        }
      } catch (err) {
        console.warn('[StoreManager] reportInventoryIssue error', err);
      }
    }
    // local fallback
    set((s) => ({
      inventory: s.inventory.map((item) =>
        item.id === itemId ? { ...item, status, updatedAt: new Date().toISOString() } : item,
      ),
    }));
    return true;
  },

  confirmImportRequestReceived: async (requestId) => {
    try {
      const numId = Number(requestId);
      if (isNaN(numId)) return false;
      const res = await storeManagerApi.confirmImportRequestReceived(numId);
      if (res.data?.ok !== false) {
        await get().fetchImportRequests();
        await get().fetchInventory();
        return true;
      }
    } catch (err) {
      console.warn('[StoreManager] confirmImportRequestReceived error', err);
    }
    return false;
  },

  dispatchTransfer: async (id) => {
    try {
      const numId = Number(id);
      if (isNaN(numId)) return false;
      const res = await storeManagerApi.dispatchTransferRequest(numId);
      if (res.data?.ok !== false) {
        await get().fetchTransferRequests();
        await get().fetchInventory();
        return true;
      }
    } catch (err) {
      console.warn('[StoreManager] dispatchTransfer error', err);
    }
    return false;
  },

  receiveTransfer: async (id) => {
    try {
      const numId = Number(id);
      if (isNaN(numId)) return false;
      const res = await storeManagerApi.receiveTransferRequest(numId);
      if (res.data?.ok !== false) {
        await get().fetchTransferRequests();
        await get().fetchInventory();
        return true;
      }
    } catch (err) {
      console.warn('[StoreManager] receiveTransfer error', err);
    }
    return false;
  },

  /* ── feedback ───────────────────────────────────────────── */

  updateFeedbackStatus: async (feedbackId, status) => {
    try {
      const numId = Number(feedbackId);
      if (!isNaN(numId)) {
        const res = await storeManagerApi.updateFeedbackStatus(numId, status);
        if (res.data?.ok !== false) {
          await get().fetchFeedbacks();
          return true;
        }
      }
    } catch (err) {
      console.warn('[StoreManager] updateFeedbackStatus error', err);
    }
    // local fallback
    set((s) => ({
      feedbacks: s.feedbacks.map((fb) => (fb.id === feedbackId ? { ...fb, status } : fb)),
    }));
    return false;
  },
}));

/* ── exported helpers (backward compat) ───────────────────── */

export function getBranchMenuState(menuStates: BranchMenuItemState[], productId: string) {
  return (
    menuStates.find((item) => item.productId === productId) ?? {
      productId,
      branchId: getBranchId(),
      enabled: true,
      stockStatus: 'available' as const,
      updatedAt: new Date().toISOString(),
    }
  );
}

export function getStoreManagerProducts() {
  return [];
}
