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

const initialAccounts: StaffAccount[] = [
  {
    id: 'od-001',
    username: 'operations.director',
    password: '123456',
    fullName: 'Võ Hoàng Nam',
    email: 'operations.director@vnlfastfood.vn',
    phone: '0905000000',
    role: 'OPERATIONS_DIRECTOR',
    title: 'Giám đốc vận hành',
    branchId: 'all-branches',
    branchName: 'Toàn chuỗi VNL FastFood',
    status: 'active',
    dateOfBirth: '1995-01-01',
  },
  {
    id: 'mgr-001',
    username: 'manager.haichau',
    password: '123456',
    fullName: 'Nguyễn Tiến Lộc',
    email: 'loc.manager@vnlfastfood.vn',
    phone: '0905001001',
    role: 'STORE_MANAGER',
    title: 'Quản lý chi nhánh',
    branchId: 'branch-hai-chau',
    branchName: 'VNL FastFood - Hải Châu',
    managerAccountId: 'od-001',
    status: 'active',
    dateOfBirth: '1995-01-01',
  },
  {
    id: 'mgr-002',
    username: 'manager.sontra',
    password: '123456',
    fullName: 'Trần Hà My',
    email: 'my.store@vnlfastfood.vn',
    phone: '0905001002',
    role: 'STORE_MANAGER',
    title: 'Quản lý chi nhánh',
    branchId: 'branch-son-tra',
    branchName: 'VNL FastFood - Sơn Trà',
    managerAccountId: 'od-001',
    status: 'active',
    dateOfBirth: '1995-01-01',
  },
  {
    id: 'mgr-003',
    username: 'manager.hue',
    password: '123456',
    fullName: 'Lê Hoàng Nam',
    email: 'nam.store@vnlfastfood.vn',
    phone: '0905001003',
    role: 'STORE_MANAGER',
    title: 'Quản lý chi nhánh',
    branchId: 'branch-hue-center',
    branchName: 'VNL FastFood - Huế Center',
    managerAccountId: 'od-001',
    status: 'active',
    dateOfBirth: '1995-01-01',
  },
  {
    id: 'emp-001',
    username: 'khang.cashier',
    password: '123456',
    fullName: 'Trần Minh Khang',
    email: 'khang.cashier@vnlfastfood.vn',
    phone: '0905123456',
    role: 'STAFF',
    title: 'Nhân viên POS',
    branchId: 'branch-hai-chau',
    branchName: 'VNL FastFood - Hải Châu',
    managerAccountId: 'mgr-001',
    status: 'active',
    dateOfBirth: '1995-01-01',
  },
  {
    id: 'emp-002',
    username: 'ngoc.kitchen',
    password: '123456',
    fullName: 'Lê Bảo Ngọc',
    email: 'ngoc.kitchen@vnlfastfood.vn',
    phone: '0914333444',
    role: 'STAFF',
    title: 'Nhân viên POS',
    branchId: 'branch-hai-chau',
    branchName: 'VNL FastFood - Hải Châu',
    managerAccountId: 'mgr-001',
    status: 'active',
    dateOfBirth: '1995-01-01',
  },
  {
    id: 'emp-003',
    username: 'huy.delivery',
    password: '123456',
    fullName: 'Phạm Quốc Huy',
    email: 'huy.delivery@vnlfastfood.vn',
    phone: '0935666777',
    role: 'STAFF',
    title: 'Nhân viên POS',
    branchId: 'branch-hai-chau',
    branchName: 'VNL FastFood - Hải Châu',
    managerAccountId: 'mgr-001',
    status: 'locked',
    dateOfBirth: '1995-01-01',
  },
];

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
          if (error?.response) {
            return {
              ok: false,
              message: error.response.data?.message || "Sai tài khoản, mật khẩu hoặc vai trò!"
            };
          }

          console.warn("⚠️ API C# đang tắt hoặc lỗi, tự động chuyển sang chế độ OFFLINE (Mock Data)...");
          
          // 2. FALLBACK: DÙNG LẠI MOCK DATA NẾU C# LỖI
          const account = get().accounts.find((item) => item.role === authRole && matchesIdentity(item, identity));

          if (!account) {
            return { ok: false, message: 'Không tìm thấy tài khoản (Offline Mode).' };
          }

          if (account.status === 'locked') {
            return { ok: false, message: 'Tài khoản này đang bị khóa. Vui lòng liên hệ quản lý.' };
          }

          if (account.password !== password) {
            return { ok: false, message: 'Mật khẩu chưa đúng.' };
          }

          return { ok: true, message: 'Đăng nhập thành công (Offline Mode).', account };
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
          console.warn("⚠️ Không thể kết nối tới Backend, tự động chuyển sang chế độ OFFLINE (Mock Data)...");

          const account = get().accounts.find((item) => item.id === accountId);
          if (!account) return { ok: false, message: 'Không tìm thấy tài khoản (Offline Mode).' };

          const nextPassword = payload.newPassword?.trim();
          if (nextPassword) {
            if (payload.currentPassword !== account.password) {
              return { ok: false, message: 'Mật khẩu hiện tại chưa đúng (Offline Mode).' };
            }

            if (nextPassword.length < 6) {
              return { ok: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự (Offline Mode).' };
            }
          }

          const updatedAccount: StaffAccount = {
            ...account,
            fullName: payload.fullName.trim(),
            email: payload.email.trim(),
            phone: payload.phone.trim(),
            password: nextPassword || account.password,
          };

          set((state) => ({
            accounts: state.accounts.map((item) => item.id === accountId ? updatedAccount : item),
          }));

          return { ok: true, message: 'Đã cập nhật thông tin cá nhân (Offline Mode).', account: updatedAccount };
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