import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StoreManagerRole } from '../../store-manager/types';
import axiosClient from '../../../api/axiosClient';
import { setStaffAccessToken } from '../../../lib/authTokens';

type StaffAccountRole = 'STAFF' | 'STORE_MANAGER' | 'OPERATIONS_DIRECTOR';
type StaffAccountStatus = 'active' | 'locked';
type StaffPasswordResetStatus = 'pending' | 'resolved';
type StaffPasswordResetTargetRole = 'STORE_MANAGER' | 'OPERATIONS_DIRECTOR' | 'SYSTEM_ADMIN';

export interface StaffAccount {
  id: string;
  username: string;
  password: string;
  fullName: string;
  email: string;
  phone: string;
  role: StaffAccountRole;
  title: string;
  branchId: string;
  branchName: string;
  managerAccountId?: string;
  status: StaffAccountStatus;
  dateOfBirth?: string;
}

export interface StaffPasswordResetRequest {
  id: string;
  requesterAccountId: string;
  username: string;
  fullName: string;
  role: StaffAccountRole;
  branchId: string;
  branchName: string;
  targetRole: StaffPasswordResetTargetRole;
  targetAccountId?: string;
  status: StaffPasswordResetStatus;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  temporaryPassword?: string;
}

interface StaffAuthState {
  accounts: StaffAccount[];
  passwordResetRequests: StaffPasswordResetRequest[];
  signInStaff: (identity: string, password: string, role: StoreManagerRole) => Promise<{ ok: boolean; message: string; account?: StaffAccount }>;
  requestPasswordReset: (identity: string, role: StoreManagerRole) => { ok: boolean; message: string; request?: StaffPasswordResetRequest };
  resolvePasswordResetRequest: (requestId: string, resolvedBy: string, customPassword?: string) => { ok: boolean; message: string; temporaryPassword?: string };
  updateStaffAccountProfile: (accountId: string, payload: StaffProfileUpdatePayload) => Promise<{ ok: boolean; message: string; account?: StaffAccount }>;
  findAccountById: (accountId?: string | null) => StaffAccount | null;
}

interface StaffProfileUpdatePayload {
  fullName: string;
  email: string;
  phone: string;
  currentPassword?: string;
  newPassword?: string;
}

const initialAccounts: StaffAccount[] = [];

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function toAuthRole(role: StoreManagerRole): StaffAccountRole {
  if (role === 'OPERATIONS_DIRECTOR' || role === 'MANAGER') return 'OPERATIONS_DIRECTOR';
  if (role === 'STORE_MANAGER' || role === 'STORE_ADMIN') return 'STORE_MANAGER';
  return 'STAFF';
}

function matchesIdentity(account: StaffAccount, identity: string) {
  const normalized = normalize(identity);
  const normalizedPhone = identity.replace(/\D/g, '');

  return (
    normalize(account.username) === normalized
    || normalize(account.email) === normalized
    || normalize(account.fullName) === normalized
    || (normalizedPhone.length > 0 && account.phone.replace(/\D/g, '') === normalizedPhone)
  );
}

function generateTemporaryPassword() {
  return `VNL@${Math.floor(100000 + Math.random() * 900000)}`;
}

function buildResetTarget(account: StaffAccount, accounts: StaffAccount[]) {
  if (account.role === 'STAFF') {
    return {
      targetRole: 'STORE_MANAGER' as const,
      targetAccountId: accounts.find((item) => item.id === account.managerAccountId)?.id,
    };
  }

  if (account.role === 'STORE_MANAGER') {
    return {
      targetRole: 'OPERATIONS_DIRECTOR' as const,
      targetAccountId: accounts.find((item) => item.role === 'OPERATIONS_DIRECTOR')?.id,
    };
  }

  return {
    targetRole: 'SYSTEM_ADMIN' as const,
    targetAccountId: undefined,
  };
}

export const useStaffAuthStore = create<StaffAuthState>()(
  persist(
    (set, get) => ({
      accounts: initialAccounts,
      passwordResetRequests: [],

      // ==========================================================
      // HÀM ĐĂNG NHẬP SIÊU CẤP HYBRID (ONLINE SQL + OFFLINE MOCK)
      // ==========================================================
      signInStaff: async (identity, password, role) => {
        const authRole = toAuthRole(role);

        try {
          // 1. GỌI API C# TRƯỚC
          const response = await axiosClient.post('/auth/staff-login', {
            username: identity,
            password: password
          });

          if (response.data.ok) {
            const dbAcc = response.data.account;
            const apiRole = (dbAcc.role ?? 'STAFF') as StaffAccountRole;

            if (apiRole !== authRole) {
              return {
                ok: false,
                message: `Tài khoản thuộc vai trò ${formatStaffRole(apiRole)}, không khớp với vai trò đang chọn.`,
              };
            }

            if (response.data.accessToken) {
              setStaffAccessToken(response.data.accessToken);
            }

            const phone = String(dbAcc.id ?? identity);
            const realAccount: StaffAccount = {
              id: phone,
              username: dbAcc.username || identity,
              password: '',
              fullName: dbAcc.fullName || identity,
              email: `${dbAcc.username || identity}@vnlfastfood.vn`,
              phone,
              role: apiRole,
              title: formatStaffRole(apiRole),
              branchId: String(dbAcc.branchId ?? ''),
              branchName: dbAcc.branchName || 'VNL FastFood',
              status: 'active',
            };

            return { ok: true, message: 'Đăng nhập thành công.', account: realAccount };
          }
          
          return { ok: false, message: "Sai tài khoản hoặc mật khẩu từ Server!" };

        } catch (error: any) {
          console.error("Staff login error:", error);
          return {
            ok: false,
            message: error.response?.data?.message || "Không thể kết nối tới máy chủ. Vui lòng kiểm tra Backend C#."
          };
        }
      },

      requestPasswordReset: (identity, role) => {
        const authRole = toAuthRole(role);
        if (authRole === 'OPERATIONS_DIRECTOR') {
    return {
      ok: false,
      message: 'Chức năng quên mật khẩu chỉ áp dụng cho Nhân viên POS và Quản lý chi nhánh.',
    };
  }

        const account = get().accounts.find((item) => item.role === authRole && matchesIdentity(item, identity));

        if (!account) {
          return { ok: false, message: 'Không tìm thấy username/email tương ứng với vai trò đã chọn.' };
        }

        const existedPending = get().passwordResetRequests.find(
          (item) => item.requesterAccountId === account.id && item.status === 'pending',
        );
        if (existedPending) {
          return { ok: true, message: 'Yêu cầu quên mật khẩu đã được gửi trước đó và đang chờ cấp lại.', request: existedPending };
        }

        const target = buildResetTarget(account, get().accounts);
        const request: StaffPasswordResetRequest = {
          id: `spr-${Date.now()}`,
          requesterAccountId: account.id,
          username: account.username,
          fullName: account.fullName,
          role: account.role,
          branchId: account.branchId,
          branchName: account.branchName,
          targetRole: target.targetRole,
          targetAccountId: target.targetAccountId,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({ passwordResetRequests: [request, ...state.passwordResetRequests] }));

        const targetLabel = target.targetRole === 'STORE_MANAGER'
          ? `quản lý chi nhánh ${account.branchName}`
          : target.targetRole === 'OPERATIONS_DIRECTOR'
            ? 'giám đốc vận hành'
            : 'quản trị hệ thống';

        return { ok: true, message: `Đã gửi yêu cầu cấp lại mật khẩu đến ${targetLabel}.`, request };
      },

      resolvePasswordResetRequest: (requestId, resolvedBy, customPassword) => {
        const request = get().passwordResetRequests.find((item) => item.id === requestId);
        if (!request) return { ok: false, message: 'Không tìm thấy yêu cầu.' };
        if (request.status === 'resolved') {
          return { ok: false, message: 'Yêu cầu này đã được xử lý rồi.', temporaryPassword: request.temporaryPassword };
        }

        let temporaryPassword = customPassword;
        if (!temporaryPassword) {
          const account = get().accounts.find((a) => a.id === request.requesterAccountId);
          if (account && account.dateOfBirth) {
            const dateOnly = account.dateOfBirth.split('T')[0];
            const parts = dateOnly.split('-'); // YYYY-MM-DD
            if (parts.length === 3) {
              temporaryPassword = `${parts[2]}${parts[1]}${parts[0]}`;
            }
          }
        }
        if (!temporaryPassword) {
          temporaryPassword = generateTemporaryPassword();
        }

        const resolvedAt = new Date().toISOString();

        set((state) => ({
          accounts: state.accounts.map((account) => account.id === request.requesterAccountId
            ? { ...account, password: temporaryPassword, status: 'active' }
            : account),
          passwordResetRequests: state.passwordResetRequests.map((item) => item.id === requestId
            ? { ...item, status: 'resolved', temporaryPassword, resolvedAt, resolvedBy }
            : item),
        }));

        return { ok: true, message: `Đã cấp lại mật khẩu cho ${request.username}.`, temporaryPassword };
      },

      updateStaffAccountProfile: async (accountId, payload) => {
        try {
          const response = await axiosClient.put('/auth/staff-profile', {
            fullName: payload.fullName,
            email: payload.email,
            currentPassword: payload.currentPassword,
            newPassword: payload.newPassword,
          });

          if (response.data.ok) {
            const dbAcc = response.data.account;
            const updatedAccount: StaffAccount = {
              id: dbAcc.id,
              username: dbAcc.username,
              password: payload.newPassword || '',
              fullName: dbAcc.fullName,
              email: dbAcc.email,
              phone: dbAcc.phone,
              role: dbAcc.role,
              title: formatStaffRole(dbAcc.role),
              branchId: dbAcc.branchId,
              branchName: dbAcc.branchName || 'VNL FastFood',
              status: 'active',
            };

            set((state) => ({
              accounts: state.accounts.map((item) => item.id === accountId ? updatedAccount : item),
            }));

            return { ok: true, message: response.data.message || 'Đã cập nhật thông tin cá nhân.', account: updatedAccount };
          }
          return { ok: false, message: response.data.message || 'Cập nhật thất bại.' };
        } catch (error: any) {
          console.error("Update profile error:", error);
          return {
            ok: false,
            message: error.response?.data?.message || "Không thể kết nối tới máy chủ để cập nhật thông tin."
          };
        }
      },

      findAccountById: (accountId) => get().accounts.find((item) => item.id === accountId) ?? null,
    }),
    {
      name: 'vnl-fastfood-staff-auth-store',
      partialize: (state) => ({
        passwordResetRequests: state.passwordResetRequests,
      }),
    },
  ),
);

export function formatStaffRole(role: StaffAccountRole) {
  switch (role) {
    case 'STAFF':
      return 'Nhân viên POS';
    case 'STORE_MANAGER':
      return 'Quản lý chi nhánh';
    case 'OPERATIONS_DIRECTOR':
      return 'Giám đốc vận hành';
    default:
      return role;
  }
}