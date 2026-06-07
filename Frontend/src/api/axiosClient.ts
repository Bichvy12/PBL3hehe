import axios from 'axios';
import {
  clearCustomerAccessToken,
  clearStaffAccessToken,
  getCustomerAccessToken,
  getStaffAccessToken,
} from '../lib/authTokens';

/** baseURL đã gồm tiền tố /api — các request chỉ cần path tương đối, ví dụ `/Dish`, `/auth/staff-login` */
const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const hostIp = isLocalhost ? 'localhost' : window.location.hostname;

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? '/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const url = config.url ?? '';

  if (url.startsWith('/auth/') && url !== '/auth/staff-profile') {
    return config;
  }

  if (url.startsWith('/delivery/menu')) {
    return config;
  }

  const customerPaths = ['/customer-profile', '/order/create'];
  const useCustomerToken = customerPaths.some((p) => url.startsWith(p));

  if (useCustomerToken) {
    const customerToken = getCustomerAccessToken();
    if (customerToken) config.headers.Authorization = `Bearer ${customerToken}`;
    return config;
  }

  const staffToken = getStaffAccessToken();
  if (staffToken) {
    config.headers.Authorization = `Bearer ${staffToken}`;
    const selectedBranchId = localStorage.getItem('vnl_selected_branch_id');
    if (selectedBranchId) {
      config.headers['X-Branch-Id'] = selectedBranchId;
    }
    return config;
  }

  const customerToken = getCustomerAccessToken();
  if (customerToken) config.headers.Authorization = `Bearer ${customerToken}`;

  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const url: string = error?.config?.url ?? '';
      if (!url.includes('/auth/')) {
        clearStaffAccessToken();
        clearCustomerAccessToken();
      }
    }
    console.error('API Error:', error?.response?.data ?? error.message);
    return Promise.reject(error);
  },
);

export default axiosClient;
