export type StoreManagerRole = 'STORE_MANAGER' | 'STORE_ADMIN' | 'MANAGER' | 'OPERATIONS_DIRECTOR' | 'STAFF' | 'CASHIER';

export type StaffSession = {
  accountId?: string;
  username?: string;
  fullName: string;
  role: StoreManagerRole;
  branchId: string;
  branchName: string;
  email?: string;
  phone?: string;
  title?: string;
};

export type EmployeeStatus = 'active' | 'locked';
export type EmployeeGender = 'Nam' | 'Nữ' | 'Khác';

export interface BranchEmployee {
  id: string;
  branchId: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  dateOfBirth: string;
  citizenId: string;
  gender: EmployeeGender;
  username: string;
  password: string;
  role: 'Quản lý' | 'Thu ngân' | 'Bếp' | 'Phục vụ' | 'Giao hàng';
  status: EmployeeStatus;
}

export type BranchOrderStatus = 'new' | 'preparing' | 'ready' | 'delivering' | 'completed' | 'cancelled';

export interface BranchOrderLine {
  name: string;
  quantity: number;
  price: number;
}

export interface BranchOrder {
  id: string;
  branchId: string;
  code: string;
  customerName: string;
  orderDate: string;
  createdAt: string;
  handledBy: string;
  type: 'Tại quầy' | 'Online' | 'Giao hàng';
  status: BranchOrderStatus;
  items: BranchOrderLine[];
  subtotal: number;
  discount: number;
  total: number;
  note?: string;
}

export interface BranchMenuItemState {
  productId: string;
  branchId: string;
  enabled: boolean;
  stockStatus: 'available' | 'sold-out';
  updatedAt: string;
}

export interface DishSaleStat {
  productId: string;
  branchId: string;
  dishName: string;
  period: 'day' | 'week' | 'month';
  quantitySold: number;
  revenue: number;
}

export type InventoryStatus = 'safe' | 'low' | 'out' | 'damaged';

export interface InventoryItem {
  id: string;
  branchId: string;
  name: string;
  quantity: number;
  unit: string;
  warningThreshold: number;
  status: InventoryStatus;
  updatedAt: string;
}

export interface ImportRequest {
  id: string;
  branchId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  createdAt: string;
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
  status: 'scheduled' | 'in_transit' | 'completed' | 'cancelled';
  scheduledDate: string;
}

export interface BranchCustomer {
  id: string;
  branchId: string;
  fullName: string;
  email: string;
  phone: string;
  hasOnlineAccount: boolean;
  loyaltyPoints: number;
  lastOrderAt: string;
}

export interface CustomerFeedback {
  id: string;
  branchId: string;
  customerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  content: string;
  status: 'new' | 'processing' | 'resolved';
  createdAt: string;
}

/* ============================================================
   API response types — used by storeManagerStore mappers
   ============================================================ */

/** Branch menu item as returned by GET /manager/branch-menu */
export interface ApiBranchMenuItem {
  masterMenuItemId: number;
  dishId: number;
  dishName: string;
  price: number;
  categoryName: string;
  image: string | null;
  isActiveGlobal: boolean;
  isActiveAtBranch: boolean;
}

/** Revenue analytics from GET /manager/analytics/revenue */
export interface RevenueData {
  totalRevenue: number;
  orderCount: number;
  averageOrderValue: number;
  dailyRevenue: { date: string; amount: number; orders: number }[];
}

/** Top-selling dish from GET /manager/analytics/top-dishes */
export interface ApiTopDish {
  dishId: number;
  dishName: string;
  totalQuantity: number;
  totalRevenue: number;
}
