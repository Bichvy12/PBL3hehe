/* ============================================================
   Store Manager — API client
   Gọi /manager/* (ManagerController) và /Employee (EmployeeController)
   ============================================================ */
import axiosClient from '../../../api/axiosClient';

export const storeManagerApi = {
  /* ── Employees (/Employee) ──────────────────────────────── */
  getEmployees: (branchId?: string) =>
    axiosClient.get(branchId ? `/manager/employees/${branchId}` : '/Employee'),

  createEmployee: (data: Record<string, unknown>) =>
    axiosClient.post('/Employee', data),

  updateEmployee: (id: string, data: Record<string, unknown>) =>
    axiosClient.put(`/Employee/${id}`, data),

  deleteEmployee: (id: string) =>
    axiosClient.delete(`/Employee/${id}`),

  createAccount: (phone: string) =>
    axiosClient.post(`/Employee/${phone}/create-account`),

  resetPassword: (id: string) =>
    axiosClient.put(`/Employee/${id}/reset-password`),

  /* ── Orders (/manager/orders) ───────────────────────────── */
  getOrders: () =>
    axiosClient.get('/manager/orders'),

  getOrder: (id: number) =>
    axiosClient.get(`/manager/orders/${id}`),

  updateOrderStatus: (id: number, status: string) =>
    axiosClient.put(`/manager/orders/${id}/status`, { status }),

  /* ── Analytics (/manager/analytics) ─────────────────────── */
  getRevenue: (from: string, to: string) =>
    axiosClient.get('/manager/analytics/revenue', { params: { from, to } }),

  getTopDishes: (from: string, to: string, limit = 10) =>
    axiosClient.get('/manager/analytics/top-dishes', { params: { from, to, limit } }),

  /* ── Inventory (/manager/inventory) ─────────────────────── */
  getInventory: () =>
    axiosClient.get('/manager/inventory'),

  updateInventory: (id: number, currentStock: number) =>
    axiosClient.put(`/manager/inventory/${id}`, { currentStock }),

  /* ── Import Requests (/manager/import-requests) ─────────── */
  getImportRequests: () =>
    axiosClient.get('/manager/import-requests'),

  createImportRequest: (data: { ingredientId: number; quantity: number; note?: string }) =>
    axiosClient.post('/manager/import-requests', data),

  createImportRequestsBatch: (requests: { ingredientId: number; quantity: number; note?: string }[]) =>
    axiosClient.post('/manager/import-requests/batch', requests),

  updateImportRequestStatus: (id: number, status: string) =>
    axiosClient.put(`/manager/import-requests/${id}/status`, { status }),

  confirmImportRequestReceived: (id: number) =>
    axiosClient.post(`/manager/import-requests/${id}/receive`),

  getIngredients: () =>
    axiosClient.get('/supply/ingredients'),

  dispatchTransferRequest: (id: number) =>
    axiosClient.post(`/Supply/transfer-requests/${id}/dispatch`),

  receiveTransferRequest: (id: number) =>
    axiosClient.post(`/Supply/transfer-requests/${id}/receive`),

  getTransferRequests: () =>
    axiosClient.get('/Supply/transfer-requests'),

  /* ── Branch Menu (/manager/branch-menu) ─────────────────── */
  getBranchMenu: () =>
    axiosClient.get('/manager/branch-menu'),

  toggleBranchMenuItem: (masterMenuItemId: number) =>
    axiosClient.put(`/manager/branch-menu/${masterMenuItemId}/toggle`),

  /* ── Customers (/manager/customers) ─────────────────────── */
  getCustomers: () =>
    axiosClient.get('/manager/customers'),

  /* ── Feedbacks (/manager/feedbacks) ─────────────────────── */
  getFeedbacks: () =>
    axiosClient.get('/manager/feedbacks'),

  updateFeedbackStatus: (id: number, status: string) =>
    axiosClient.put(`/manager/feedbacks/${id}/status`, { status }),
};
