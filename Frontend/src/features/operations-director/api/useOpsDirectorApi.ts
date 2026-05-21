// features/operations-director/api/useOpsDirectorApi.ts
import { useCallback, useEffect, useState } from 'react';
import {
  opsDirectorApi,
  Branch,
  BranchPerformance,
  DashboardSummaryResponse,
  RevenueStatsResponse,
  MasterMenuItem,
  Ingredient,
  ImportRequest,
  TransferRequest,
  Employee,
  Role,
  Category,
  BestSeller,
  Kpi,
} from './opsDirectorApi';

// ==================== Generic Hook ====================

function useApi<T>(
  apiCall: () => Promise<{ data: T }>,
  dependencies: React.DependencyList = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall();
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// ==================== Branch Hooks ====================

export function useBranches() {
  return useApi(() => opsDirectorApi.getBranches());
}

export function useBranch(id: string | undefined) {
  return useApi(
    () => opsDirectorApi.getBranchById(id!),
    [id]
  );
}

export function useCreateBranch() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBranch = useCallback(async (data: Parameters<typeof opsDirectorApi.createBranch>[0]) => {
    setLoading(true);
    setError(null);
    try {
      const response = await opsDirectorApi.createBranch(data);
      return { success: true, data: response.data };
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Tạo chi nhánh thất bại';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createBranch, loading, error };
}

export function useUpdateBranch() {
  const [loading, setLoading] = useState(false);

  const updateBranch = useCallback(async (id: string, data: Parameters<typeof opsDirectorApi.updateBranch>[1]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.updateBranch(id, data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateBranch, loading };
}

export function useToggleBranchStatus() {
  const [loading, setLoading] = useState(false);

  const toggleStatus = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.toggleBranchStatus(id);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { toggleStatus, loading };
}

export function useAssignBranchManager() {
  const [loading, setLoading] = useState(false);

  const assignManager = useCallback(async (id: string, managerPhone: string | null) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.assignBranchManager(id, managerPhone);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { assignManager, loading };
}

// ==================== Dashboard Hooks ====================

export function useDashboardSummary() {
  return useApi(() => opsDirectorApi.getDashboardSummary());
}

export function useRevenueStats(period: string = 'today') {
  return useApi(
    () => opsDirectorApi.getRevenueStats(period),
    [period]
  );
}

export function useBranchPerformance() {
  return useApi(() => opsDirectorApi.getBranchPerformance());
}

// ==================== Master Menu Hooks ====================

export function useMasterMenu(status?: string, isCombo?: boolean) {
  return useApi(
    () => opsDirectorApi.getMasterMenu(status, isCombo),
    [status, isCombo]
  );
}

export function useCreateMasterMenuItem() {
  const [loading, setLoading] = useState(false);

  const createItem = useCallback(async (data: Parameters<typeof opsDirectorApi.createMasterMenuItem>[0]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.createMasterMenuItem(data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createItem, loading };
}

export function useUpdateMasterMenuItem() {
  const [loading, setLoading] = useState(false);

  const updateItem = useCallback(async (id: number, data: Parameters<typeof opsDirectorApi.updateMasterMenuItem>[1]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.updateMasterMenuItem(id, data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateItem, loading };
}

export function useDeleteMasterMenuItem() {
  const [loading, setLoading] = useState(false);

  const deleteItem = useCallback(async (id: number) => {
    setLoading(true);
    try {
      await opsDirectorApi.deleteMasterMenuItem(id);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteItem, loading };
}

export function useUpdateMenuPrice() {
  const [loading, setLoading] = useState(false);

  const updatePrice = useCallback(async (id: number, basePrice: number) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.updateMenuPrice(id, basePrice);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { updatePrice, loading };
}

export function useSyncMenuToBranches() {
  const [loading, setLoading] = useState(false);

  const syncMenu = useCallback(async () => {
    setLoading(true);
    try {
      await opsDirectorApi.syncMenuToBranches();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { syncMenu, loading };
}

// ==================== Supply Hooks ====================

export function useIngredients() {
  return useApi(() => opsDirectorApi.getIngredients());
}

export function useCreateIngredient() {
  const [loading, setLoading] = useState(false);

  const createIngredient = useCallback(async (data: Parameters<typeof opsDirectorApi.createIngredient>[0]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.createIngredient(data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createIngredient, loading };
}

export function useUpdateIngredient() {
  const [loading, setLoading] = useState(false);

  const updateIngredient = useCallback(async (id: number, data: Parameters<typeof opsDirectorApi.updateIngredient>[1]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.updateIngredient(id, data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateIngredient, loading };
}

export function useToggleIngredient() {
  const [loading, setLoading] = useState(false);

  const toggleIngredient = useCallback(async (id: number) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.toggleIngredient(id);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { toggleIngredient, loading };
}

export function useImportRequests(status?: string) {
  return useApi(
    () => opsDirectorApi.getImportRequests(status),
    [status]
  );
}

export function useApproveImportRequest() {
  const [loading, setLoading] = useState(false);

  const approve = useCallback(async (id: number, approvedBy: string) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.approveImportRequest(id, approvedBy);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { approve, loading };
}

export function useRejectImportRequest() {
  const [loading, setLoading] = useState(false);

  const reject = useCallback(async (id: number, approvedBy: string) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.rejectImportRequest(id, approvedBy);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { reject, loading };
}

export function useTransferRequests() {
  return useApi(() => opsDirectorApi.getTransferRequests());
}

export function useCreateTransferRequest() {
  const [loading, setLoading] = useState(false);

  const createTransfer = useCallback(async (data: Parameters<typeof opsDirectorApi.createTransferRequest>[0]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.createTransferRequest(data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createTransfer, loading };
}

// ==================== Employee Hooks ====================

export function useEmployees() {
  return useApi(() => opsDirectorApi.getEmployees());
}

export function useSearchEmployees(keyword?: string) {
  return useApi(
    () => opsDirectorApi.searchEmployees(keyword),
    [keyword]
  );
}

export function useCreateEmployee() {
  const [loading, setLoading] = useState(false);

  const createEmployee = useCallback(async (data: Parameters<typeof opsDirectorApi.createEmployee>[0]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.createEmployee(data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createEmployee, loading };
}

export function useUpdateEmployee() {
  const [loading, setLoading] = useState(false);

  const updateEmployee = useCallback(async (phone: string, data: Parameters<typeof opsDirectorApi.updateEmployee>[1]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.updateEmployee(phone, data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateEmployee, loading };
}

export function useDeleteEmployee() {
  const [loading, setLoading] = useState(false);

  const deleteEmployee = useCallback(async (phone: string) => {
    setLoading(true);
    try {
      await opsDirectorApi.deleteEmployee(phone);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteEmployee, loading };
}

export function useCreateEmployeeAccount() {
  const [loading, setLoading] = useState(false);

  const createAccount = useCallback(async (phone: string) => {
    setLoading(true);
    try {
      await opsDirectorApi.createEmployeeAccount(phone);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createAccount, loading };
}

export function useEmployeeRoles() {
  return useApi(() => opsDirectorApi.getEmployeeRoles());
}

export function useEmployeeStores() {
  return useApi(() => opsDirectorApi.getEmployeeStores());
}

// ==================== Role Hooks ====================

export function useRoles() {
  return useApi(() => opsDirectorApi.getRoles());
}

export function useCreateRole() {
  const [loading, setLoading] = useState(false);

  const createRole = useCallback(async (data: Parameters<typeof opsDirectorApi.createRole>[0]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.createRole(data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createRole, loading };
}

export function useDeleteRole() {
  const [loading, setLoading] = useState(false);

  const deleteRole = useCallback(async (id: number) => {
    setLoading(true);
    try {
      await opsDirectorApi.deleteRole(id);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteRole, loading };
}

// ==================== Category Hooks ====================

export function useCategories() {
  return useApi(() => opsDirectorApi.getCategories());
}

export function useCategory(id: number | undefined) {
  return useApi(
    () => opsDirectorApi.getCategoryById(id!),
    [id]
  );
}

export function useCreateCategory() {
  const [loading, setLoading] = useState(false);

  const createCategory = useCallback(async (data: Parameters<typeof opsDirectorApi.createCategory>[0]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.createCategory(data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createCategory, loading };
}

export function useUpdateCategory() {
  const [loading, setLoading] = useState(false);

  const updateCategory = useCallback(async (id: number, data: Parameters<typeof opsDirectorApi.updateCategory>[1]) => {
    setLoading(true);
    try {
      const response = await opsDirectorApi.updateCategory(id, data);
      return { success: true, data: response.data };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateCategory, loading };
}

export function useDeleteCategory() {
  const [loading, setLoading] = useState(false);

  const deleteCategory = useCallback(async (id: number) => {
    setLoading(true);
    try {
      await opsDirectorApi.deleteCategory(id);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.response?.data?.message || err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteCategory, loading };
}