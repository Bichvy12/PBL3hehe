import axiosClient from './axiosClient';

// ─── Types khớp với backend response ─────────────────────────

export type ApiOrderItem = {
  orderItemID: number;
  dishID: number;
  dishName: string;
  imageUrl?: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type ApiOrder = {
  orderID: number;
  orderCode: string;
  orderType: string;
  status: string;
  subtotal: number;
  promotionDiscount: number;
  loyaltyDiscount: number;
  shippingFee: number;
  vatAmount: number;
  total: number;
  paymentMethod: string | null;
  receivedAmount: number;
  changeAmount: number;
  customerPhone: string | null;
  customerName: string | null;
  customerPointsSnapshot: number | null;
  redeemedPoints: number | null;
  promotionID: number | null;
  promotionTitle?: string | null;
  note: string | null;
  shiftID: number | null;
  cashierPhone: string | null;
  createdAt: string;
  paidAt: string | null;
  items: ApiOrderItem[];
};

export type ApiShift = {
  shiftID: number;
  shiftName: string;
  openingCash: number;
  closingCash: number | null;
  status: string;
  cashierPhone: string | null;
  storeID: string | null;
  openedAt: string;
  closedAt: string | null;
  totalRevenue?: number;
  totalOrders?: number;
};

export type ApiShiftStats = {
  shiftID: number;
  openOrdersCount: number;
  completedOrdersCount: number;
  totalRevenue: number;
  cashRevenue: number;
  transferRevenue: number;
};

export type ApiCustomer = {
  customerID?: number;
  phone: string;
  fullName: string;
  loyaltyPoints: number;
  email?: string;
  createdAt?: string;
};

export type ApiPromotion = {
  promotionID: number;
  title: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minSubtotal: number;
  isActive: boolean;
  startDate: string | null;
  endDate: string | null;
};

export type ApiDish = {
  dishID: number;
  dishName: string;
  price: number;
  imageUrl: string;
  description: string;
  categoryName: string;
  isAvailable: boolean;
};

export type ServiceResult<T = unknown> = {
  success: boolean;
  message: string;
  data?: T;
};

function unwrapOrder(payload: unknown): ApiOrder | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;
  if ('orderID' in obj) return obj as ApiOrder;
  if (obj.data && typeof obj.data === 'object' && 'orderID' in (obj.data as object)) {
    return obj.data as ApiOrder;
  }
  if (obj.order && typeof obj.order === 'object' && 'orderID' in (obj.order as object)) {
    return obj.order as ApiOrder;
  }
  return null;
}

function toServiceResult<T>(payload: unknown, fallbackMessage: string): ServiceResult<T> {
  if (!payload || typeof payload !== 'object') {
    return { success: false, message: fallbackMessage };
  }
  const obj = payload as Record<string, unknown>;
  const success = obj.success === true || obj.ok === true;
  const message = String(obj.message ?? fallbackMessage);
  const data = (obj.data ?? obj.order ?? payload) as T;
  return { success, message, data };
}

function handleApiError<T>(err: any, fallbackMessage: string): ServiceResult<T> {
  console.error('API call error:', err);
  const data = err.response?.data;
  const message = data?.message ?? data?.Message ?? err.message ?? fallbackMessage;
  return {
    success: false,
    message: String(message),
  };
}

// ─── Shift API ────────────────────────────────────────────────

export const shiftApi = {
  getActive: () =>
    axiosClient.get<ApiShift | null>('/Shift/active').then((r) => r.data),

  open: (payload: {
    shiftName: string;
    openingCash: number;
    cashierPhone?: string;
    storeID?: string;
  }) =>
    axiosClient
      .post<ServiceResult<ApiShift>>('/Shift/open', payload)
      .then((r) => toServiceResult<ApiShift>(r.data, 'Mở ca thất bại'))
      .catch((err) => handleApiError<ApiShift>(err, 'Mở ca thất bại')),

  close: (shiftId: number, closingCash: number) =>
    axiosClient
      .post<ServiceResult<ApiShift>>(`/Shift/${shiftId}/close`, { closingCash })
      .then((r) => toServiceResult<ApiShift>(r.data, 'Đóng ca thất bại'))
      .catch((err) => handleApiError<ApiShift>(err, 'Đóng ca thất bại')),

  getHistory: () =>
    axiosClient.get<ApiShift[]>('/Shift/history').then((r) => r.data ?? []),

  getStats: (shiftId: number) =>
    axiosClient.get<ApiShiftStats>(`/Shift/${shiftId}/stats`).then((r) => r.data),
};

// ─── Order API ────────────────────────────────────────────────

export const orderApi = {
  getActive: () =>
    axiosClient.get<ApiOrder | null>('/Order/active').then((r) => r.data),

  create: () =>
    axiosClient.post<ApiOrder>('/Order').then((r) => unwrapOrder(r.data)),

  addItem: (orderId: number, dishID: number, quantity = 1) =>
    axiosClient
      .post<ApiOrder>(`/Order/${orderId}/items`, { dishID, quantity })
      .then((r) => unwrapOrder(r.data)),

  updateItemQuantity: (orderId: number, itemId: number, quantity: number) =>
    axiosClient
      .put<ApiOrder>(`/Order/${orderId}/items/${itemId}`, { quantity })
      .then((r) => unwrapOrder(r.data)),

  removeItem: (orderId: number, itemId: number) =>
    axiosClient
      .delete<ApiOrder>(`/Order/${orderId}/items/${itemId}`)
      .then((r) => unwrapOrder(r.data)),

  saveNote: (orderId: number, note: string) =>
    axiosClient
      .put(`/Order/${orderId}/note`, { note })
      .then((r) => toServiceResult(r.data, 'Cập nhật ghi chú thất bại')),

  applyPromotion: (orderId: number, promotionID: number) =>
    axiosClient
      .post<ApiOrder>(`/Order/${orderId}/promotion`, { promotionID })
      .then((r) => {
        const order = unwrapOrder(r.data);
        return {
          success: !!order,
          message: order ? 'Đã áp dụng khuyến mãi.' : 'Không áp dụng được khuyến mãi.',
          data: order ?? undefined,
        } satisfies ServiceResult<ApiOrder>;
      }),

  clearPromotion: (orderId: number) =>
    axiosClient
      .delete<ApiOrder>(`/Order/${orderId}/promotion`)
      .then((r) => {
        const order = unwrapOrder(r.data);
        return {
          success: !!order,
          message: 'Đã bỏ khuyến mãi.',
          data: order ?? undefined,
        } satisfies ServiceResult<ApiOrder>;
      }),

  redeemPoints: (orderId: number, points: number) =>
    axiosClient
      .post<ApiOrder>(`/Order/${orderId}/redeem-points`, { points })
      .then((r) => {
        const order = unwrapOrder(r.data);
        return {
          success: !!order,
          message: order ? `Đã đổi ${points} điểm.` : 'Không đổi được điểm.',
          data: order ?? undefined,
        } satisfies ServiceResult<ApiOrder>;
      }),

  revertPoints: (orderId: number) =>
    axiosClient
      .delete<ApiOrder>(`/Order/${orderId}/redeem-points`)
      .then((r) => {
        const order = unwrapOrder(r.data);
        return {
          success: !!order,
          message: 'Đã hoàn tác đổi điểm.',
          data: order ?? undefined,
        } satisfies ServiceResult<ApiOrder>;
      }),

  checkout: (
    orderId: number,
    payload: {
      paymentMethod: string;
      receivedAmount: number;
      printReceipt?: boolean;
    },
  ) =>
    axiosClient
      .post(`/Order/${orderId}/checkout`, payload)
      .then((r) => {
        const order = unwrapOrder(r.data);
        return {
          success: r.data?.ok === true || !!order,
          message: String(r.data?.message ?? 'Thanh toán thất bại'),
          data: order ?? undefined,
        } satisfies ServiceResult<ApiOrder>;
      }),
};

// ─── Customer API ─────────────────────────────────────────────

export const customerApi = {
  findByPhone: (phone: string) =>
    axiosClient
      .get<ApiCustomer>('/Customer', { params: { phone } })
      .then((r) => r.data)
      .catch(() => null),

  register: (phone: string, fullName: string) =>
    axiosClient
      .post('/Customer', { phone, fullName })
      .then((r) => {
        const customer = (r.data?.data ?? r.data) as ApiCustomer;
        return {
          success: r.data?.ok === true,
          message: String(r.data?.message ?? 'Đăng ký thất bại'),
          data: customer?.phone ? customer : undefined,
        } satisfies ServiceResult<ApiCustomer>;
      }),

  attachToOrder: (orderId: number, phone: string) =>
    axiosClient
      .post(`/Customer/attach/${orderId}`, { phone })
      .then((r) => toServiceResult<ApiCustomer>(r.data, 'Gắn khách thất bại')),

  detachFromOrder: (orderId: number) =>
    axiosClient
      .delete(`/Customer/detach/${orderId}`)
      .then((r) => toServiceResult(r.data, 'Gỡ khách thất bại')),
};

// ─── Promotion API ────────────────────────────────────────────

export const promotionApi = {
  getActive: () =>
    axiosClient.get<ApiPromotion[]>('/Promotion/active', { params: { channel: 'pos' } }).then((r) => r.data ?? []),
};

// ─── Dish API ─────────────────────────────────────────────────

export const dishApi = {
  getAll: () => axiosClient.get<ApiDish[]>('/Dish').then((r) => r.data ?? []),

  search: (keyword?: string, categoryID?: number) =>
    axiosClient
      .get<ApiDish[]>('/Dish/search', { params: { Keyword: keyword, CategoryID: categoryID } })
      .then((r) => r.data ?? []),

  getCategories: () => axiosClient.get('/Category').then((r) => r.data),
};
