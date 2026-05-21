/**
 * Legacy compatibility file.
 *
 * Từ bước 2 trở đi, mock data đã được tách theo từng module:
 * - POS/staff: src/features/pos/data/posMockData.ts
 * - Online orders nội bộ: src/features/online-orders/data/onlineOrdersMockData.ts
 * - Delivery customer: src/features/delivery/data/*
 *
 * File này chỉ giữ re-export để tránh vỡ import cũ.
 */

export {
  posCustomers as customers,
  posProducts as products,
  posShifts as shifts,
  posStoreOrders as storeOrders,
} from '../features/pos/data/posMockData';

export { onlineOrdersMockData as onlineOrders } from '../features/online-orders/data/onlineOrdersMockData';
