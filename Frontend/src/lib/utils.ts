import { create } from 'zustand';
import axiosClient from '../api/axiosClient'; // <--- NHỚ TRỎ ĐÚNG ĐƯỜNG DẪN 
import {
  posCustomers,
  posProducts, // Vẫn giữ mock data để phòng hờ
  posPromotions,
  posStoreOrders,
} from '../features/pos/data/posMockData';
import type {
  CheckoutPaymentPayload,
  Customer,
  PosPromotion,
  Product,
  Shift,
  ShiftName,
  StoreOrder,
} from '../types';

interface PosState {
  activeOrderId: string;
  orders: StoreOrder[];
  completedOrders: StoreOrder[];
  products: Product[];
  customers: Customer[];
  promotions: PosPromotion[];
  currentShift: Shift | null;
  isShiftOpen: boolean;
  
  // ---> THÊM HÀM MỚI ĐỂ GỌI API MENU TỪ C#
  fetchProducts: () => Promise<void>; 

  setActiveOrder: (orderId: string) => void;
  openShift: (payload: { name: ShiftName; openingCash: number }) => void;
  closeShift: () => void;
  createOrder: () => void;
  updateOrderGuests: (orderId: string, guests: number) => void;
  addProductToOrder: (product: Product) => void;
  increaseItemQuantity: (orderId: string, itemId: string) => void;
  decreaseItemQuantity: (orderId: string, itemId: string) => void;
  removeItemFromOrder: (orderId: string, itemId: string) => void;
  saveOrderNote: (orderId: string, note: string) => void;
  applyPromotion: (orderId: string, promotionId: string) => { ok: boolean; message: string };
  clearPromotion: (orderId: string) => void;
  findCustomerByPhone: (phone: string) => Customer | null;
  registerCustomer: (payload: { fullName: string; phone: string }) => Customer;
  attachCustomerToOrder: (orderId: string, customer: Customer) => void;
  clearCustomerFromOrder: (orderId: string) => void;
  redeemCustomerPoints: (orderId: string) => { ok: boolean; message: string };
  revertRedeemedPoints: (orderId: string) => void;
  completeOrderPayment: (payload: CheckoutPaymentPayload) => StoreOrder | null;
}

// ... (Giữ nguyên các hàm helper: buildDraftOrder, calcPromotionDiscount, recalculateOrder, nextOrderSerial như cũ của ní)
function buildDraftOrder(serial: number): StoreOrder {
  return { id: `o-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, code: `#POS-${serial}`, guests: 1, type: 'in-store', items: [], subtotal: 0, discount: 0, shippingFee: 0, total: 0, createdAt: new Date().toISOString(), status: 'open', note: '', promotionDiscount: 0, loyaltyDiscount: 0, redeemedPoints: 0 };
}
function calcPromotionDiscount(order: StoreOrder, promotion: PosPromotion | undefined) {
  if (!promotion) return 0;
  if (promotion.minSubtotal && order.subtotal < promotion.minSubtotal) return 0;
  if (promotion.deliveryOnly && (order.type !== 'delivery' || order.shippingFee <= 0)) return 0;
  if (promotion.requiredProductIds?.length) {
    const hasRequired = order.items.some((item) => promotion.requiredProductIds?.includes(item.productId));
    if (!hasRequired) return 0;
  }
  if (promotion.id === 'promo-free-delivery') return order.shippingFee;
  if (promotion.discountType === 'percentage') return Math.round(order.subtotal * promotion.discountValue / 100);
  return promotion.discountValue;
}
function recalculateOrder(order: StoreOrder, promotions: PosPromotion[]): StoreOrder {
  const subtotal = order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const promotion = promotions.find((item) => item.id === order.promotionId);
  const promotionDiscount = calcPromotionDiscount({ ...order, subtotal }, promotion);
  const loyaltyDiscount = Math.floor((order.redeemedPoints ?? 0) / 100) * 10000;
  const discount = Math.min(subtotal + order.shippingFee, promotionDiscount + loyaltyDiscount);
  return { ...order, subtotal, promotionTitle: promotionDiscount > 0 ? promotion?.title : undefined, promotionDiscount, loyaltyDiscount, discount, total: Math.max(0, subtotal - discount + order.shippingFee) };
}
function nextOrderSerial(orders: StoreOrder[], completedOrders: StoreOrder[]) { return 4830 + orders.length + completedOrders.length; }


export const usePosStore = create<PosState>((set, get) => ({
  activeOrderId: posStoreOrders[0]?.id ?? '',
  orders: posStoreOrders.map((order) => recalculateOrder(order, [...posPromotions])),
  completedOrders: [],
  products: posProducts, // Khởi tạo bằng mock data trước
  customers: posCustomers,
  promotions: [...posPromotions],
  currentShift: null,
  isShiftOpen: false,

  // ========================================================
  // HÀM LẤY MENU MÓN ĂN TỪ C# SQL SERVER
  // ========================================================
  fetchProducts: async () => {
    try {
      // Dựa vào hình chụp, ní có DishController. Tui đoán API GET sẽ là /api/dish
      const response = await axiosClient.get('/Dish');
      
      if (response.data && Array.isArray(response.data)) {
        // Chuyển đổi dữ liệu từ bảng SQL sang chuẩn Product của React
        const realProducts: Product[] = response.data.map((dish: any) => ({
          id: dish.dishID.toString(),
          name: dish.dishName,
          price: dish.price,
          originalPrice: dish.price, // Nếu có khuyến mãi thì chỉnh sau
          image: dish.imageUrl || 'https://via.placeholder.com/150',
          category: dish.categoryName,
          categoryId: dish.categoryID?.toString(),
          isAvailable: dish.isAvailable,
          description: dish.description
        }));

        set({ products: realProducts });
        console.log("🍔 Đã tải Menu thật từ SQL Server thành công!");
      }
    } catch (error) {
      console.warn("⚠️ Không gọi được API Menu (C# chưa chạy?). Đang xài Mock Data.");
      // Lỗi thì cứ để nguyên posProducts (Mock data) xài tiếp, không sập web!
    }
  },

  setActiveOrder: (orderId) => set({ activeOrderId: orderId }),
  openShift: ({ name, openingCash }) => set({
    currentShift: { id: `shift-${Date.now()}`, name, openingCash, openedAt: new Date().toISOString(), status: 'open' },
    isShiftOpen: true,
  }),
  closeShift: () => {
    const { currentShift } = get();
    if (!currentShift) return;
    set({ currentShift: { ...currentShift, closedAt: new Date().toISOString(), status: 'closed' }, isShiftOpen: false });
  },

  createOrder: () => {
    const { orders, completedOrders, promotions } = get();
    const newOrder = recalculateOrder(buildDraftOrder(nextOrderSerial(orders, completedOrders)), promotions);
    set({ orders: [newOrder], activeOrderId: newOrder.id });
  },
  updateOrderGuests: (orderId, guests) => set((state) => ({
    orders: state.orders.map((order) => order.id === orderId ? { ...order, guests: Math.max(1, guests || 1) } : order),
  })),
  addProductToOrder: (product) => {
    const { activeOrderId, orders, promotions } = get();
    set({
      orders: orders.map((order) => {
        if (order.id !== activeOrderId) return order;
        const existing = order.items.find((item) => item.productId === product.id);
        const updated: StoreOrder = existing
          ? { ...order, items: order.items.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item) }
          : { ...order, items: [...order.items, { id: `${order.id}-${product.id}-${Date.now()}`, productId: product.id, name: product.name, image: product.image, unitPrice: product.price, quantity: 1 }] };
        return recalculateOrder(updated, promotions);
      }),
    });
  },
  increaseItemQuantity: (orderId, itemId) => set((state) => ({
    orders: state.orders.map((order) => order.id !== orderId ? order : recalculateOrder({ ...order, items: order.items.map((item) => item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item) }, state.promotions)),
  })),
  decreaseItemQuantity: (orderId, itemId) => set((state) => ({
    orders: state.orders.map((order) => {
      if (order.id !== orderId) return order;
      const target = order.items.find((item) => item.id === itemId);
      if (!target) return order;
      const items = target.quantity <= 1 ? order.items.filter((item) => item.id !== itemId) : order.items.map((item) => item.id === itemId ? { ...item, quantity: item.quantity - 1 } : item);
      return recalculateOrder({ ...order, items }, state.promotions);
    }),
  })),
  removeItemFromOrder: (orderId, itemId) => set((state) => ({
    orders: state.orders.map((order) => order.id !== orderId ? order : recalculateOrder({ ...order, items: order.items.filter((item) => item.id !== itemId) }, state.promotions)),
  })),
  saveOrderNote: (orderId, note) => set((state) => ({ orders: state.orders.map((order) => order.id === orderId ? { ...order, note } : order) })),
  applyPromotion: (orderId, promotionId) => {
    const { orders, promotions } = get();
    const order = orders.find((item) => item.id === orderId);
    const promotion = promotions.find((item) => item.id === promotionId);
    if (!order || !promotion) return { ok: false, message: 'Không tìm thấy order hoặc voucher.' };
    const preview = recalculateOrder({ ...order, promotionId }, promotions);
    if ((preview.promotionDiscount ?? 0) <= 0) return { ok: false, message: 'Đơn hiện tại chưa đủ điều kiện để áp dụng voucher này.' };
    set({ orders: orders.map((item) => item.id === orderId ? preview : item) });
    return { ok: true, message: `Đã áp dụng ${promotion.title}.` };
  },
  clearPromotion: (orderId) => set((state) => ({ orders: state.orders.map((order) => order.id === orderId ? recalculateOrder({ ...order, promotionId: undefined, promotionTitle: undefined, promotionDiscount: 0 }, state.promotions) : order) })),
  findCustomerByPhone: (phone) => get().customers.find((customer) => customer.phone === phone.trim()) ?? null,
  registerCustomer: ({ fullName, phone }) => {
    const customer: Customer = { id: `c-${Date.now()}`, fullName, phone, loyaltyPoints: 0 };
    set((state) => ({ customers: [customer, ...state.customers] }));
    return customer;
  },
  attachCustomerToOrder: (orderId, customer) => set((state) => ({
    orders: state.orders.map((order) => order.id === orderId ? { ...order, customerId: customer.id, customerName: customer.fullName, customerPhone: customer.phone, customerPointsSnapshot: customer.loyaltyPoints } : order),
  })),
  clearCustomerFromOrder: (orderId) => set((state) => ({
    orders: state.orders.map((order) => order.id === orderId ? recalculateOrder({ ...order, customerId: undefined, customerName: undefined, customerPhone: undefined, customerPointsSnapshot: undefined, redeemedPoints: 0, loyaltyDiscount: 0 }, state.promotions) : order),
  })),
  redeemCustomerPoints: (orderId) => {
    const { orders, promotions } = get();
    const order = orders.find((item) => item.id === orderId);
    if (!order?.customerId) return { ok: false, message: 'Chưa có khách hàng trên đơn.' };
    const points = order.customerPointsSnapshot ?? 0;
    if (points < 100) return { ok: false, message: 'Khách hàng chưa đủ 100 điểm để đổi.' };
    const redeemablePoints = Math.floor(points / 100) * 100;
    const updated = recalculateOrder({ ...order, redeemedPoints: redeemablePoints, customerPointsSnapshot: points - redeemablePoints }, promotions);
    set({ orders: orders.map((item) => item.id === orderId ? updated : item) });
    return { ok: true, message: `Đã đổi ${redeemablePoints} điểm.` };
  },
  revertRedeemedPoints: (orderId) => set((state) => ({
    orders: state.orders.map((order) => {
      if (order.id !== orderId || !order.customerId || !(order.redeemedPoints && order.redeemedPoints > 0)) return order;
      return recalculateOrder({ ...order, customerPointsSnapshot: (order.customerPointsSnapshot ?? 0) + order.redeemedPoints, redeemedPoints: 0 }, state.promotions);
    }),
  })),
  completeOrderPayment: (payload) => {
    const { orders, completedOrders, promotions, customers } = get();
    const targetOrder = orders.find((order) => order.id === payload.orderId);
    if (!targetOrder) return null;
    const paidOrder: StoreOrder = {
      ...recalculateOrder(targetOrder, promotions),
      total: payload.finalTotal,
      status: 'paid',
      paymentMethod: payload.paymentMethod,
      receivedAmount: payload.receivedAmount,
      changeAmount: payload.changeAmount,
      vatEnabled: payload.vatEnabled,
      vatAmount: payload.vatAmount,
      printReceipt: payload.printReceipt,
      paymentReference: payload.referenceCode,
      paymentNote: payload.paymentNote,
      paidAt: new Date().toISOString(),
    };
    const updatedCustomers = customers.map((customer) => {
      if (customer.id !== paidOrder.customerId) return customer;
      return {
        ...customer,
        loyaltyPoints: Math.max(0, (paidOrder.customerPointsSnapshot ?? customer.loyaltyPoints) + 1),
      };
    });
    const newOrder = recalculateOrder(buildDraftOrder(nextOrderSerial([], [...completedOrders, paidOrder])), promotions);
    set({
      completedOrders: [paidOrder, ...completedOrders],
      customers: updatedCustomers,
      orders: [newOrder],
      activeOrderId: newOrder.id,
    });
    return paidOrder;
  },
}));