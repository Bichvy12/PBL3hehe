import axiosClient from '../../../api/axiosClient';

export const deliveryApi = {
  // Public Menu
  getMenuCategories: () => axiosClient.get('/delivery/menu/categories'),
  getMenuProducts: () => axiosClient.get('/delivery/menu/products'),
  getFeaturedProducts: () => axiosClient.get('/delivery/menu/featured'),
  validateCoupon: (code: string, subtotal: number) =>
    axiosClient.get('/Promotion/validate', { params: { code, subtotal } }),
  getActivePromotions: (channel?: string) =>
    axiosClient.get('/Promotion/active', { params: { channel } }),

  // Customer Profile & Address Book
  getAddresses: (customerId: number) => axiosClient.get(`/customer-profile/${customerId}/addresses`),
  addAddress: (data: any) => axiosClient.post('/customer-profile/addresses', data),
  updateAddress: (addressId: number, data: any) => axiosClient.put(`/customer-profile/addresses/${addressId}`, data),
  deleteAddress: (addressId: number) => axiosClient.delete(`/customer-profile/addresses/${addressId}`),

  // Customer Orders
  getOrderHistory: (customerId: number) => axiosClient.get(`/customer-profile/${customerId}/orders`),
  createOrder: (data: any) => axiosClient.post('/order/create', data),
  trackOrder: (orderCode: string, phone: string) => axiosClient.get(`/Order/track/${orderCode}`, { params: { phone } }),
  getBranches: () => axiosClient.get('/Order/branches'),
  submitFeedback: (data: any) => axiosClient.post('/customer-profile/feedbacks', data),
};
