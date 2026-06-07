import { clearStaffAccessToken } from '../../lib/authTokens';
import type { StaffSession, StoreManagerRole } from './types';

export const STAFF_SESSION_KEY = 'vnl_fastfood_staff_session';

export const STORE_MANAGER_ROLES: StoreManagerRole[] = ['STORE_MANAGER', 'STORE_ADMIN'];
export const OPERATIONS_DIRECTOR_ROLES: StoreManagerRole[] = ['OPERATIONS_DIRECTOR', 'MANAGER'];

export function isStoreManagerRole(role?: string | null) {
  return STORE_MANAGER_ROLES.includes((role ?? '') as StoreManagerRole);
}

export function isOperationsDirectorRole(role?: string | null) {
  return OPERATIONS_DIRECTOR_ROLES.includes((role ?? '') as StoreManagerRole);
}

export function saveStaffSession(session: StaffSession) {
  window.localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(session));
}

export function getStaffSession(): StaffSession | null {
  const raw = window.localStorage.getItem(STAFF_SESSION_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as StaffSession;
  } catch {
    window.localStorage.removeItem(STAFF_SESSION_KEY);
    return null;
  }
}

export function clearStaffSession() {
  window.localStorage.removeItem(STAFF_SESSION_KEY);
  window.localStorage.removeItem('vnl_selected_branch_id');
  window.localStorage.removeItem('vnl_selected_branch_name');
  clearStaffAccessToken();
}

export function getFallbackManagerSession(): StaffSession {
  return {
    fullName: 'Nguyễn Tiến Lộc',
    role: 'STORE_MANAGER',
    branchId: 'branch-hai-chau',
    branchName: 'VNL FastFood - Hải Châu',
    email: 'loc.manager@vnlfastfood.vn',
  };
}
