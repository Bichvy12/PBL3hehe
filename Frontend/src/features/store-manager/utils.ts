import type { BranchOrderStatus, CustomerFeedback, EmployeeStatus, InventoryStatus } from './types';

export function formatVnd(value: number) {
  return `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));
}

export function orderStatusLabel(status: BranchOrderStatus) {
  const labels: Record<BranchOrderStatus, string> = {
    new: 'Mới',
    preparing: 'Đang chuẩn bị',
    ready: 'Sẵn sàng',
    delivering: 'Đang giao',
    completed: 'Hoàn tất',
    cancelled: 'Đã hủy',
  };
  return labels[status];
}

export function orderStatusBadge(status: BranchOrderStatus) {
  if (status === 'completed') return 'sm-badge sm-badge--green';
  if (status === 'cancelled') return 'sm-badge sm-badge--red';
  if (status === 'new') return 'sm-badge sm-badge--blue';
  return 'sm-badge sm-badge--yellow';
}

export function employeeStatusLabel(status: EmployeeStatus) {
  return status === 'active' ? 'Đang hoạt động' : 'Đã khóa';
}

export function employeeStatusBadge(status: EmployeeStatus) {
  return status === 'active' ? 'sm-badge sm-badge--green' : 'sm-badge sm-badge--red';
}

export function inventoryStatusLabel(status: InventoryStatus) {
  const labels: Record<InventoryStatus, string> = {
    safe: 'Ổn định',
    low: 'Sắp hết',
    out: 'Hết hàng',
    damaged: 'Hư hỏng',
  };
  return labels[status];
}

export function inventoryStatusBadge(status: InventoryStatus) {
  if (status === 'safe') return 'sm-badge sm-badge--green';
  if (status === 'low') return 'sm-badge sm-badge--yellow';
  return 'sm-badge sm-badge--red';
}

export function feedbackStatusLabel(status: CustomerFeedback['status']) {
  const labels: Record<CustomerFeedback['status'], string> = {
    new: 'Mới',
    processing: 'Đang xử lý',
    resolved: 'Đã xử lý',
  };
  return labels[status];
}

export function feedbackStatusBadge(status: CustomerFeedback['status']) {
  if (status === 'new') return 'sm-badge sm-badge--blue';
  if (status === 'resolved') return 'sm-badge sm-badge--green';
  return 'sm-badge sm-badge--yellow';
}
