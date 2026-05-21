export const STAFF_TOKEN_KEY = 'vnl_staff_access_token';
export const CUSTOMER_TOKEN_KEY = 'vnl_customer_access_token';

export function setStaffAccessToken(token: string) {
  localStorage.setItem(STAFF_TOKEN_KEY, token);
}

export function getStaffAccessToken(): string | null {
  return localStorage.getItem(STAFF_TOKEN_KEY);
}

export function clearStaffAccessToken() {
  localStorage.removeItem(STAFF_TOKEN_KEY);
}

export function setCustomerAccessToken(token: string) {
  localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
}

export function getCustomerAccessToken(): string | null {
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

export function clearCustomerAccessToken() {
  localStorage.removeItem(CUSTOMER_TOKEN_KEY);
}
