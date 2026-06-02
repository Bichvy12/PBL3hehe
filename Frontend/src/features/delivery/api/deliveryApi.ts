import axiosClient from '../../../api/axiosClient';

export const deliveryApi = {
  // Public Menu
  getMenuCategories: () => axiosClient.get('/delivery/menu/categories'),
  getMenuProducts: () => axiosClient.get('/delivery/menu/products'),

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
};
