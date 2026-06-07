/**
 * usePosApi — hook trung tâm cho trang POS (Giai đoạn 2: API thật)
 */

import { useCallback, useEffect } from 'react';
import { create } from 'zustand';
import { getStaffSession } from '../features/store-manager/session';
import {
  customerApi,
  dishApi,
  orderApi,
  promotionApi,
  shiftApi,
  type ApiCustomer,
  type ApiDish,
  type ApiOrder,
  type ApiPromotion,
  type ApiShift,
} from './posApi';

export type { ApiCustomer, ApiPromotion } from './posApi';
import axiosClient from '../api/axiosClient';

import type { ProductBadge, ProductCategory } from '../types';

export type PosProduct = {
  id: string;
  name: string;
  price: number;
  description: string;
  category: ProductCategory;
  image: string;
  badge?: ProductBadge;
};

export type PosOrderItem = {
  id: string;
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
};

export type PosOrder = {
  id: string;
  code: string;
  type: string;
  status: string;
  guests: number;
  createdAt: string;
  items: PosOrderItem[];
  subtotal: number;
  promotionDiscount: number;
  promotionTitle?: string;
  loyaltyDiscount: number;
  shippingFee: number;
  vatAmount: number;
  total: number;
  discount: number;
  customerPhone?: string;
  customerName?: string;
  customerPointsSnapshot?: number;
  redeemedPoints?: number;
  promotionId?: string;
  note?: string;
  shiftID?: number;
  paymentMethod?: string;
  receivedAmount?: number;
  changeAmount?: number;
  paidAt?: string;
};

export type PosPromotion = {
  id: string;
  title: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minSubtotal: number;
};

interface SharedPosState {
  initialized: boolean;
  initializedToken: string | null;
  shift: ApiShift | null;
  order: PosOrder | null;
  products: PosProduct[];
  promotions: PosPromotion[];
  categories: { categoryID: number; categoryName: string }[];
  loading: boolean;
  error: string | null;
  setInitialized: (val: boolean) => void;
  setInitializedToken: (val: string | null) => void;
  setShift: (val: ApiShift | null | ((prev: ApiShift | null) => ApiShift | null)) => void;
  setOrder: (val: PosOrder | null | ((prev: PosOrder | null) => PosOrder | null)) => void;
  setProducts: (val: PosProduct[]) => void;
  setPromotions: (val: PosPromotion[]) => void;
  setCategories: (val: { categoryID: number; categoryName: string }[]) => void;
  setLoading: (val: boolean) => void;
  setError: (val: string | null) => void;
  reset: () => void;
}

const useSharedPosStore = create<SharedPosState>((set) => ({
  initialized: false,
  initializedToken: null,
  shift: null,
  order: null,
  products: [],
  promotions: [],
  categories: [],
  loading: true,
  error: null,
  setInitialized: (initialized) => set({ initialized }),
  setInitializedToken: (initializedToken) => set({ initializedToken }),
  setShift: (shift) => set((state) => ({
    shift: typeof shift === 'function' ? shift(state.shift) : shift
  })),
  setOrder: (order) => set((state) => ({
    order: typeof order === 'function' ? order(state.order) : order
  })),
  setProducts: (products) => set({ products }),
  setPromotions: (promotions) => set({ promotions }),
  setCategories: (categories) => set({ categories }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  reset: () => set({
    initialized: false,
    initializedToken: null,
    shift: null,
    order: null,
    products: [],
    promotions: [],
    categories: [],
    loading: true,
    error: null,
  }),
}));

function mapDish(d: ApiDish): PosProduct {
  return {
    id: String(d.dishID),
    name: d.dishName,
    price: d.price,
    description: d.description ?? '',
    category: d.categoryName || '',
    image: d.imageUrl || '/placeholder.png',
  };
}

export function mapOrder(o: ApiOrder): PosOrder {
  return {
    id: String(o.orderID),
    code: o.orderCode,
    type: o.orderType,
    status: o.status,
    guests: 1,
    createdAt: o.createdAt,
    items: (o.items ?? []).map((i) => ({
      id: String(i.orderItemID),
      productId: String(i.dishID),
      name: i.dishName,
      image: i.imageUrl || '/placeholder.png',
      unitPrice: i.unitPrice,
      quantity: i.quantity,
    })),
    subtotal: o.subtotal,
    promotionDiscount: o.promotionDiscount,
    promotionTitle: o.promotionTitle ?? undefined,
    loyaltyDiscount: o.loyaltyDiscount,
    shippingFee: o.shippingFee,
    vatAmount: o.vatAmount,
    total: o.total,
    discount: o.promotionDiscount + o.loyaltyDiscount,
    customerPhone: o.customerPhone ?? undefined,
    customerName: o.customerName ?? undefined,
    customerPointsSnapshot: o.customerPointsSnapshot ?? undefined,
    redeemedPoints: o.redeemedPoints ?? undefined,
    promotionId: o.promotionID != null ? String(o.promotionID) : undefined,
    note: o.note ?? undefined,
    shiftID: o.shiftID ?? undefined,
    paymentMethod: o.paymentMethod ?? undefined,
    receivedAmount: o.receivedAmount,
    changeAmount: o.changeAmount,
    paidAt: o.paidAt ?? undefined,
  };
}

function mapPromotion(p: ApiPromotion): PosPromotion {
  return {
    id: String(p.promotionID),
    title: p.title,
    description: p.description,
    discountType: p.discountType,
    discountValue: p.discountValue,
    minSubtotal: p.minSubtotal,
  };
}

export function usePosApi() {
  const {
    initialized, setInitialized,
    initializedToken, setInitializedToken,
    shift, setShift,
    order, setOrder,
    products, setProducts,
    promotions, setPromotions,
    categories, setCategories,
    loading, setLoading,
    error, setError,
    reset
  } = useSharedPosStore();

  const applyOrder = useCallback((apiOrder: ApiOrder | null) => {
    setOrder(apiOrder ? mapOrder(apiOrder) : null);
  }, [setOrder]);

  const reloadDishes = useCallback(async () => {
    try {
      const dishes = await dishApi.getAll();
      setProducts(dishes.map(mapDish));
    } catch (e) {
      console.error('Lỗi khi tải lại danh sách món ăn:', e);
    }
  }, [setProducts]);

  const refreshOrder = useCallback(async () => {
    const [active] = await Promise.all([
      orderApi.getActive(),
      reloadDishes(),
    ]);
    applyOrder(active);
    return active ? mapOrder(active) : null;
  }, [applyOrder, reloadDishes]);

  const ensurePendingOrder = useCallback(async (): Promise<PosOrder | null> => {
    const active = await orderApi.getActive();
    if (active) {
      const mapped = mapOrder(active);
      setOrder(mapped);
      return mapped;
    }
    const created = await orderApi.create();
    if (created) {
      const mapped = mapOrder(created);
      setOrder(mapped);
      return mapped;
    }
    return null;
  }, [setOrder]);

  useEffect(() => {
    const token = localStorage.getItem('vnl_staff_access_token');
    if (initialized && initializedToken === token) return;
    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!token) {
          setError('Vui lòng đăng nhập nhân viên trước khi sử dụng POS.');
          return;
        }

        const [activeShift, dishes, promos, cats] = await Promise.all([
          shiftApi.getActive(),
          dishApi.getAll(),
          promotionApi.getActive(),
          dishApi.getCategories(),
        ]);

        setShift(activeShift ?? null);
        setProducts(dishes.map(mapDish));
        setPromotions(promos.map(mapPromotion));
        setCategories(Array.isArray(cats) ? cats : []);
        setInitializedToken(token);
        setInitialized(true);

        if (activeShift?.status === 'open') {
          const active = await orderApi.getActive();
          if (active) {
            setOrder(mapOrder(active));
          } else {
            const created = await orderApi.create();
            if (created) {
              setOrder(mapOrder(created));
            }
          }
        } else {
          setOrder(null);
        }
      } catch (e) {
        console.error(e);
        setError('Không thể kết nối tới máy chủ. Hãy chạy backend và đăng nhập lại.');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [initialized, initializedToken, setShift, setProducts, setPromotions, setCategories, setInitialized, setInitializedToken, setOrder, setLoading, setError]);

  const openShift = useCallback(
    async (payload: { shiftName: string; openingCash: number; cashierPhone?: string }) => {
      const session = getStaffSession();
      const result = await shiftApi.open({
        ...payload,
        cashierPhone: payload.cashierPhone ?? session?.phone,
        storeID: session?.branchId,
      });

      if (result.success && result.data) {
        setShift(result.data);
        await ensurePendingOrder();
      }
      return result;
    },
    [ensurePendingOrder],
  );

  const closeShift = useCallback(
    async (closingCash: number) => {
      if (!shift) return { success: false, message: 'Không có ca đang mở.' };
      const result = await shiftApi.close(shift.shiftID, closingCash);
      if (result.success) {
        setShift(null);
        setOrder(null);
      }
      return result;
    },
    [shift],
  );

  const addProductToOrder = useCallback(
    async (product: PosProduct) => {
      const current = order ?? (await ensurePendingOrder());
      if (!current) return;
      const updated = await orderApi.addItem(Number(current.id), Number(product.id));
      applyOrder(updated);
    },
    [order, ensurePendingOrder, applyOrder],
  );

  const increaseItemQuantity = useCallback(
    async (_orderId: string, itemId: string) => {
      if (!order) return;
      const item = order.items.find((i) => i.id === itemId);
      if (!item) return;
      const updated = await orderApi.updateItemQuantity(
        Number(order.id),
        Number(itemId),
        item.quantity + 1,
      );
      applyOrder(updated);
    },
    [order, applyOrder],
  );

  const decreaseItemQuantity = useCallback(
    async (_orderId: string, itemId: string) => {
      if (!order) return;
      const item = order.items.find((i) => i.id === itemId);
      if (!item) return;
      const updated =
        item.quantity <= 1
          ? await orderApi.removeItem(Number(order.id), Number(itemId))
          : await orderApi.updateItemQuantity(Number(order.id), Number(itemId), item.quantity - 1);
      applyOrder(updated);
    },
    [order, applyOrder],
  );

  const removeItemFromOrder = useCallback(
    async (_orderId: string, itemId: string) => {
      if (!order) return;
      const updated = await orderApi.removeItem(Number(order.id), Number(itemId));
      applyOrder(updated);
    },
    [order, applyOrder],
  );

  const saveOrderNote = useCallback(
    async (orderId: string, note: string) => {
      await orderApi.saveNote(Number(orderId), note);
      setOrder((prev) => (prev ? { ...prev, note } : prev));
    },
    [],
  );

  const applyPromotion = useCallback(
    async (orderId: string, promotionId: string) => {
      const result = await orderApi.applyPromotion(Number(orderId), Number(promotionId));
      if (result.data) applyOrder(result.data);
      return result;
    },
    [applyOrder],
  );

  const clearPromotion = useCallback(
    async (orderId: string) => {
      const result = await orderApi.clearPromotion(Number(orderId));
      if (result.data) applyOrder(result.data);
    },
    [applyOrder],
  );

  const findCustomerByPhone = useCallback((phone: string) => customerApi.findByPhone(phone), []);

  const registerCustomer = useCallback(
    (phone: string, fullName: string) => customerApi.register(phone, fullName),
    [],
  );

  const attachCustomerToOrder = useCallback(
    async (orderId: string, phone: string) => {
      await customerApi.attachToOrder(Number(orderId), phone);
      await refreshOrder();
    },
    [refreshOrder],
  );

  const clearCustomerFromOrder = useCallback(
    async (orderId: string) => {
      await customerApi.detachFromOrder(Number(orderId));
      await refreshOrder();
    },
    [refreshOrder],
  );

  const redeemCustomerPoints = useCallback(
    async (orderId: string, points: number) => {
      const result = await orderApi.redeemPoints(Number(orderId), points);
      if (result.data) applyOrder(result.data);
      return result;
    },
    [applyOrder],
  );

  const revertRedeemedPoints = useCallback(
    async (orderId: string) => {
      const result = await orderApi.revertPoints(Number(orderId));
      if (result.data) applyOrder(result.data);
    },
    [applyOrder],
  );

  const completeOrderPayment = useCallback(
    async (payload: {
      paymentMethod: string;
      receivedAmount: number;
      printReceipt?: boolean;
    }) => {
      if (!order) return null;

      let completedOrderApi: ApiOrder | null = null;

      // Kiểm tra nếu đơn hàng đã hoàn tất từ trước (ví dụ do khách thanh toán qua điện thoại)
      try {
        const activeCheck = await orderApi.getActive();
        if (activeCheck && activeCheck.orderID === Number(order.id) && activeCheck.status === 'completed') {
          completedOrderApi = activeCheck;
        }
      } catch (e) {
        console.error('Lỗi khi kiểm tra đơn hàng active:', e);
      }

      if (!completedOrderApi) {
        // Thực hiện checkout tiêu chuẩn (bọc try-catch phòng trường hợp ném lỗi 400 do đã thanh toán rồi)
        try {
          const result = await orderApi.checkout(Number(order.id), payload);
          if (result.success && result.data) {
            completedOrderApi = result.data;
          }
        } catch (err) {
          console.warn('Standard checkout failed (could be already checked out):', err);
        }

        // Nếu vẫn chưa có thông tin đơn hàng hoàn tất, ta kiểm tra trực tiếp status và gọi lấy chi tiết đầy đủ
        if (!completedOrderApi) {
          try {
            const statusRes = await axiosClient.get(`/Order/${order.id}/status`);
            if (statusRes.data && statusRes.data.ok && statusRes.data.status === 'completed') {
              const detailsRes = await axiosClient.get<ApiOrder>(`/Order/${order.id}/details`);
              if (detailsRes.data) {
                completedOrderApi = detailsRes.data;
              }
            }
          } catch (e) {
            console.error('Lỗi khi lấy thông tin chi tiết đơn hàng đã thanh toán:', e);
          }
        }
      }

      if (!completedOrderApi) return null;

      const completed = mapOrder(completedOrderApi);
      
      // Tạo đơn hàng mới cho thu ngân tiếp tục bán
      const next = await orderApi.create();
      applyOrder(next);
      await reloadDishes();
      return completed;
    },
    [order, applyOrder, reloadDishes],
  );

  const resetPosState = useCallback(() => {
    reset();
  }, [reset]);

  return {
    loading,
    error,
    isShiftOpen: shift !== null && shift.status === 'open',
    currentShift: shift,
    order,
    orders: order ? [order] : [],
    products,
    promotions,
    categories,
    refreshOrder,
    openShift,
    closeShift,
    addProductToOrder,
    increaseItemQuantity,
    decreaseItemQuantity,
    removeItemFromOrder,
    saveOrderNote,
    applyPromotion,
    clearPromotion,
    findCustomerByPhone,
    registerCustomer,
    attachCustomerToOrder,
    clearCustomerFromOrder,
    redeemCustomerPoints,
    revertRedeemedPoints,
    completeOrderPayment,
    resetPosState,
  };
}
