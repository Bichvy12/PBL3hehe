import { posProducts } from '../../pos/data/posMockData';
import type {
  BomItem,
  BranchPerformance,
  ChainBestSeller,
  ChainImportRequest,
  ChainRevenueStat,
  Ingredient,
  MasterCombo,
  MasterMenuItem,
  OperationKpi,
  OperationsBranch,
  OperationsManager,
  PricingPolicy,
  ProcessPolicy,
  RolePolicy,
  Supplier,
  TransferRequest,
} from '../types';

export const operationsManagersMock: OperationsManager[] = [
  { id: 'mgr-001', fullName: 'Nguyễn Tiến Lộc', email: 'loc.manager@vnlfastfood.vn', phone: '0905001001', status: 'assigned' },
  { id: 'mgr-002', fullName: 'Trần Hà My', email: 'my.store@vnlfastfood.vn', phone: '0905001002', status: 'assigned' },
  { id: 'mgr-003', fullName: 'Lê Hoàng Nam', email: 'nam.store@vnlfastfood.vn', phone: '0905001003', status: 'assigned' },
  { id: 'mgr-004', fullName: 'Phạm Bảo Anh', email: 'baoanh.store@vnlfastfood.vn', phone: '0905001004', status: 'available' },
  { id: 'mgr-005', fullName: 'Đặng Minh Quân', email: 'quan.store@vnlfastfood.vn', phone: '0905001005', status: 'available' },
];

export const operationsBranchesMock: OperationsBranch[] = [
  {
    id: 'branch-hai-chau',
    code: 'VNL-HC',
    name: 'VNL FastFood - Hải Châu',
    address: '12 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',
    city: 'Đà Nẵng',
    phone: '0236 3888 999',
    openingDate: '2024-05-12',
    status: 'active',
    managerId: 'mgr-001',
    managerName: 'Nguyễn Tiến Lộc',
    revenueToday: 28450000,
    orderToday: 264,
    staffCount: 18,
  },
  {
    id: 'branch-son-tra',
    code: 'VNL-ST',
    name: 'VNL FastFood - Sơn Trà',
    address: '88 Võ Văn Kiệt, Sơn Trà, Đà Nẵng',
    city: 'Đà Nẵng',
    phone: '0236 3777 888',
    openingDate: '2024-08-02',
    status: 'active',
    managerId: 'mgr-002',
    managerName: 'Trần Hà My',
    revenueToday: 21900000,
    orderToday: 201,
    staffCount: 16,
  },
  {
    id: 'branch-hue-center',
    code: 'VNL-HUE',
    name: 'VNL FastFood - Huế Center',
    address: '35 Hùng Vương, Phú Nhuận, Huế',
    city: 'Huế',
    phone: '0234 3666 777',
    openingDate: '2025-01-18',
    status: 'active',
    managerId: 'mgr-003',
    managerName: 'Lê Hoàng Nam',
    revenueToday: 16780000,
    orderToday: 154,
    staffCount: 14,
  },
  {
    id: 'branch-tam-ky',
    code: 'VNL-TK',
    name: 'VNL FastFood - Tam Kỳ',
    address: '19 Phan Châu Trinh, Tam Kỳ, Quảng Nam',
    city: 'Quảng Nam',
    phone: '0235 3555 666',
    openingDate: '2025-07-04',
    status: 'paused',
    revenueToday: 0,
    orderToday: 0,
    staffCount: 11,
  },
  {
    id: 'branch-quy-nhon',
    code: 'VNL-QN',
    name: 'VNL FastFood - Quy Nhơn',
    address: '102 Nguyễn Tất Thành, Quy Nhơn, Bình Định',
    city: 'Bình Định',
    phone: '0256 3444 555',
    openingDate: '2025-11-20',
    status: 'active',
    revenueToday: 12440000,
    orderToday: 118,
    staffCount: 12,
  },
];

export const masterMenuItemsMock: MasterMenuItem[] = posProducts.slice(0, 18).map((product, index) => ({
  id: product.id,
  sku: `VNL-${String(index + 1).padStart(4, '0')}`,
  name: product.name,
  category: product.category,
  description: product.description,
  basePrice: product.price,
  image: product.image,
  status: index === 7 ? 'draft' : index === 11 ? 'inactive' : 'active',
  taxRate: 8,
  serviceFeeRate: product.category === 'combo' ? 3 : 2,
  availableBranches: index === 11 ? 2 : index === 7 ? 0 : 5,
  updatedAt: `2026-04-${String(10 + (index % 15)).padStart(2, '0')}T09:30:00+07:00`,
  isCombo: product.category === 'combo' || product.badge === 'combo',
}));

export const masterCombosMock: MasterCombo[] = [
  {
    id: 'combo-chain-001',
    name: 'Combo Burger Chuẩn VNL',
    itemIds: ['p1', 'p10', 'p17'],
    comboPrice: 119000,
    status: 'active',
    description: 'Burger bò, khoai tây chiên L và Coca Cola cho toàn chuỗi.',
  },
  {
    id: 'combo-chain-002',
    name: 'Combo Gà Rán Gia Đình',
    itemIds: ['p5', 'p6', 'p10', 'p18'],
    comboPrice: 219000,
    status: 'active',
    description: 'Bộ combo nhóm 2-3 người, ưu tiên khung giờ tối.',
  },
  {
    id: 'combo-chain-003',
    name: 'Breakfast Office Set',
    itemIds: ['p29', 'p21'],
    comboPrice: 79000,
    status: 'draft',
    description: 'Combo ăn sáng thử nghiệm cho nhóm khách văn phòng.',
  },
];

export const suppliersMock: Supplier[] = [
  { id: 'sup-001', name: 'FreshFarm Đà Nẵng', phone: '0906111222', email: 'freshfarm@vnl.vn', address: 'KCN Hòa Khánh, Đà Nẵng', rating: 4.8, status: 'active', leadTimeDays: 1 },
  { id: 'sup-002', name: 'Central Food Supply', phone: '0906222333', email: 'central.food@vnl.vn', address: 'Hải Châu, Đà Nẵng', rating: 4.6, status: 'active', leadTimeDays: 2 },
  { id: 'sup-003', name: 'Beverage Hub Miền Trung', phone: '0906333444', email: 'beverage@vnl.vn', address: 'Thanh Khê, Đà Nẵng', rating: 4.4, status: 'active', leadTimeDays: 2 },
  { id: 'sup-004', name: 'QuickPack Packaging', phone: '0906444555', email: 'packaging@vnl.vn', address: 'Tam Kỳ, Quảng Nam', rating: 4.1, status: 'inactive', leadTimeDays: 4 },
];

export const ingredientsMock: Ingredient[] = [
  { id: 'ing-001', code: 'ING-CHICKEN', name: 'Ức gà phi lê', category: 'Thịt tươi', unit: 'kg', safetyStock: 80, status: 'active', defaultSupplierId: 'sup-001' },
  { id: 'ing-002', code: 'ING-BUN', name: 'Bánh burger', category: 'Bánh', unit: 'cái', safetyStock: 650, status: 'active', defaultSupplierId: 'sup-002' },
  { id: 'ing-003', code: 'ING-POTATO', name: 'Khoai tây đông lạnh', category: 'Đông lạnh', unit: 'kg', safetyStock: 160, status: 'active', defaultSupplierId: 'sup-002' },
  { id: 'ing-004', code: 'ING-COLA', name: 'Coca syrup', category: 'Đồ uống', unit: 'can', safetyStock: 48, status: 'active', defaultSupplierId: 'sup-003' },
  { id: 'ing-005', code: 'ING-CHEESE', name: 'Phô mai lát', category: 'Dairy', unit: 'lát', safetyStock: 1000, status: 'active', defaultSupplierId: 'sup-001' },
  { id: 'ing-006', code: 'ING-PACK', name: 'Hộp giấy burger', category: 'Bao bì', unit: 'cái', safetyStock: 1200, status: 'inactive', defaultSupplierId: 'sup-004' },
];

export const bomItemsMock: BomItem[] = [
  { id: 'bom-001', productId: 'p1', productName: 'Big Beef Burger', ingredientId: 'ing-002', ingredientName: 'Bánh burger', quantity: 1, unit: 'cái', wastageRate: 2 },
  { id: 'bom-002', productId: 'p1', productName: 'Big Beef Burger', ingredientId: 'ing-005', ingredientName: 'Phô mai lát', quantity: 2, unit: 'lát', wastageRate: 1 },
  { id: 'bom-003', productId: 'p5', productName: 'Gà rán giòn cay 2pcs', ingredientId: 'ing-001', ingredientName: 'Ức gà phi lê', quantity: 0.32, unit: 'kg', wastageRate: 4 },
  { id: 'bom-004', productId: 'p10', productName: 'Khoai tây chiên L', ingredientId: 'ing-003', ingredientName: 'Khoai tây đông lạnh', quantity: 0.22, unit: 'kg', wastageRate: 3 },
  { id: 'bom-005', productId: 'p17', productName: 'Coca Cola', ingredientId: 'ing-004', ingredientName: 'Coca syrup', quantity: 0.08, unit: 'can', wastageRate: 1 },
];

export const chainImportRequestsMock: ChainImportRequest[] = [
  { id: 'cir-001', branchId: 'branch-hai-chau', branchName: 'VNL FastFood - Hải Châu', ingredientName: 'Bánh burger', quantity: 200, unit: 'cái', reason: 'Tồn dưới ngưỡng cảnh báo sau giờ trưa', priority: 'high', status: 'pending', requestedAt: '2026-04-27T09:15:00+07:00' },
  { id: 'cir-002', branchId: 'branch-son-tra', branchName: 'VNL FastFood - Sơn Trà', ingredientName: 'Coca syrup', quantity: 6, unit: 'can', reason: 'Sắp hết nguyên liệu nước ngọt', priority: 'urgent', status: 'pending', requestedAt: '2026-04-27T10:05:00+07:00' },
  { id: 'cir-003', branchId: 'branch-hue-center', branchName: 'VNL FastFood - Huế Center', ingredientName: 'Khoai tây đông lạnh', quantity: 80, unit: 'kg', reason: 'Chuẩn bị campaign cuối tuần', priority: 'medium', status: 'approved', requestedAt: '2026-04-26T15:20:00+07:00', approvedBy: 'Giám đốc vận hành' },
  { id: 'cir-004', branchId: 'branch-quy-nhon', branchName: 'VNL FastFood - Quy Nhơn', ingredientName: 'Hộp giấy burger', quantity: 500, unit: 'cái', reason: 'Bổ sung bao bì cho đơn online', priority: 'low', status: 'rejected', requestedAt: '2026-04-26T11:20:00+07:00', approvedBy: 'Giám đốc vận hành' },
];

export const transferRequestsMock: TransferRequest[] = [
  { id: 'trf-001', fromBranchId: 'branch-hai-chau', fromBranchName: 'VNL FastFood - Hải Châu', toBranchId: 'branch-son-tra', toBranchName: 'VNL FastFood - Sơn Trà', ingredientName: 'Coca syrup', quantity: 2, unit: 'can', status: 'scheduled', scheduledDate: '2026-04-28' },
  { id: 'trf-002', fromBranchId: 'branch-hue-center', fromBranchName: 'VNL FastFood - Huế Center', toBranchId: 'branch-tam-ky', toBranchName: 'VNL FastFood - Tam Kỳ', ingredientName: 'Hộp giấy burger', quantity: 300, unit: 'cái', status: 'draft', scheduledDate: '2026-04-30' },
];

export const chainRevenueStatsMock: ChainRevenueStat[] = [
  { period: 'today', revenue: 79570000, orders: 737, averageOrderValue: 108000, growthRate: 8.6 },
  { period: '7days', revenue: 526400000, orders: 4982, averageOrderValue: 105660, growthRate: 12.4 },
  { period: 'month', revenue: 2184500000, orders: 20310, averageOrderValue: 107558, growthRate: 16.2 },
  { period: 'quarter', revenue: 6289000000, orders: 59460, averageOrderValue: 105770, growthRate: 19.1 },
];

export const branchPerformanceMock: BranchPerformance[] = [
  { branchId: 'branch-hai-chau', branchName: 'VNL FastFood - Hải Châu', revenue: 28450000, orders: 264, growthRate: 13.8, cancellationRate: 1.6, avgPreparationTime: 8.2, customerRating: 4.7 },
  { branchId: 'branch-son-tra', branchName: 'VNL FastFood - Sơn Trà', revenue: 21900000, orders: 201, growthRate: 10.1, cancellationRate: 2.4, avgPreparationTime: 9.1, customerRating: 4.5 },
  { branchId: 'branch-hue-center', branchName: 'VNL FastFood - Huế Center', revenue: 16780000, orders: 154, growthRate: 7.3, cancellationRate: 2.1, avgPreparationTime: 9.6, customerRating: 4.4 },
  { branchId: 'branch-quy-nhon', branchName: 'VNL FastFood - Quy Nhơn', revenue: 12440000, orders: 118, growthRate: 5.8, cancellationRate: 3.2, avgPreparationTime: 10.4, customerRating: 4.2 },
  { branchId: 'branch-tam-ky', branchName: 'VNL FastFood - Tam Kỳ', revenue: 0, orders: 0, growthRate: -100, cancellationRate: 0, avgPreparationTime: 0, customerRating: 0 },
];

export const chainBestSellersMock: ChainBestSeller[] = [
  { productId: 'p14', productName: 'Combo Gà rán gia đình', quantitySold: 712, revenue: 155928000, contributionRate: 24 },
  { productId: 'p1', productName: 'Big Beef Burger', quantitySold: 603, revenue: 53667000, contributionRate: 18 },
  { productId: 'p13', productName: 'Combo Burger + Khoai + Cola', quantitySold: 476, revenue: 56644000, contributionRate: 15 },
  { productId: 'p10', productName: 'Khoai tây chiên L', quantitySold: 835, revenue: 37575000, contributionRate: 13 },
  { productId: 'p24', productName: 'Cold Brew', quantitySold: 354, revenue: 17346000, contributionRate: 9 },
];

export const operationKpisMock: OperationKpi[] = [
  { id: 'kpi-001', name: 'Thời gian chuẩn bị trung bình', value: 8.9, target: 10, unit: 'phút', status: 'good' },
  { id: 'kpi-002', name: 'Tỷ lệ hủy đơn', value: 2.2, target: 2, unit: '%', status: 'warning' },
  { id: 'kpi-003', name: 'Tỷ lệ hết món', value: 3.8, target: 3, unit: '%', status: 'warning' },
  { id: 'kpi-004', name: 'Điểm hài lòng khách hàng', value: 4.5, target: 4.6, unit: '/5', status: 'warning' },
  { id: 'kpi-005', name: 'Tỷ lệ đồng bộ menu thành công', value: 98.5, target: 98, unit: '%', status: 'good' },
];

export const rolePoliciesMock: RolePolicy[] = [
  { id: 'role-staff', roleName: 'Nhân viên POS', description: 'Bán hàng tại quầy, xử lý đơn online, mở/đóng ca.', permissions: ['POS_SELL', 'ONLINE_ORDER_PROCESS', 'SHIFT_MANAGE'], status: 'active' },
  { id: 'role-store-manager', roleName: 'Quản lý chi nhánh', description: 'Quản lý nhân sự, đơn hàng, tồn kho trong phạm vi chi nhánh.', permissions: ['BRANCH_EMPLOYEE_MANAGE', 'BRANCH_ORDER_VIEW', 'BRANCH_MENU_CONFIG', 'BRANCH_INVENTORY_REQUEST'], status: 'active' },
  { id: 'role-operations', roleName: 'Giám đốc vận hành', description: 'Quản lý toàn chuỗi, dữ liệu master và chính sách vận hành.', permissions: ['CHAIN_BRANCH_MANAGE', 'MASTER_MENU_MANAGE', 'SUPPLY_APPROVE', 'STRATEGIC_REPORT_VIEW', 'ACCESS_POLICY_MANAGE'], status: 'active' },
];

export const pricingPoliciesMock: PricingPolicy[] = [
  { id: 'price-001', name: 'Chính sách thuế VAT tiêu chuẩn', taxRate: 8, serviceFeeRate: 2, effectiveFrom: '2026-01-01', status: 'active' },
  { id: 'price-002', name: 'Phí dịch vụ combo cao điểm', taxRate: 8, serviceFeeRate: 3, effectiveFrom: '2026-04-01', status: 'active' },
  { id: 'price-003', name: 'Chính sách thử nghiệm khu vực mới', taxRate: 8, serviceFeeRate: 1.5, effectiveFrom: '2026-05-01', status: 'inactive' },
];

export const processPoliciesMock: ProcessPolicy[] = [
  { id: 'sop-001', code: 'SOP-ORDER-01', name: 'Quy trình xử lý đơn online', description: 'Chuẩn hóa tiếp nhận, xác nhận, chuẩn bị và bàn giao đơn online.', version: 'v2.3', status: 'active', updatedAt: '2026-04-10T09:00:00+07:00' },
  { id: 'sop-002', code: 'SOP-SUPPLY-02', name: 'Quy trình yêu cầu nhập hàng', description: 'Quy định luồng gửi yêu cầu, phê duyệt và điều phối nguyên liệu.', version: 'v1.8', status: 'active', updatedAt: '2026-04-12T15:30:00+07:00' },
  { id: 'sop-003', code: 'SOP-MENU-03', name: 'Quy trình đồng bộ master menu', description: 'Checklist trước khi đẩy thay đổi menu xuống toàn bộ chi nhánh.', version: 'v1.1', status: 'draft', updatedAt: '2026-04-20T11:00:00+07:00' },
  { id: 'sop-004', code: 'SOP-QUALITY-04', name: 'Quy trình kiểm soát chất lượng món', description: 'Tiêu chuẩn đóng gói, nhiệt độ món và thời gian phục vụ.', version: 'v1.0', status: 'archived', updatedAt: '2026-03-05T10:45:00+07:00' },
];
