import type {
  BranchStatus,
  ImportPriority,
  ImportRequestStatus,
  MasterMenuStatus,
  OperationKpiStatus,
  PolicyStatus,
  TransferRequestStatus,
} from './types';

export function formatVnd(value: number) {
  return `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
}

export function formatCompactVnd(value: number) {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} tỷ`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} triệu`;
  return formatVnd(value);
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

export function branchStatusLabel(status: BranchStatus) {
  const labels: Record<BranchStatus, string> = {
    active: 'Đang hoạt động',
    paused: 'Tạm ngưng',
    closed: 'Đã đóng',
  };
  return labels[status];
}

export function branchStatusBadge(status: BranchStatus) {
  if (status === 'active') return 'sm-badge sm-badge--green';
  if (status === 'paused') return 'sm-badge sm-badge--yellow';
  return 'sm-badge sm-badge--red';
}

export function menuStatusLabel(status: MasterMenuStatus) {
  const labels: Record<MasterMenuStatus, string> = {
    active: 'Đang bán',
    inactive: 'Ngưng bán',
    draft: 'Nháp',
  };
  return labels[status];
}

export function menuStatusBadge(status: MasterMenuStatus) {
  if (status === 'active') return 'sm-badge sm-badge--green';
  if (status === 'draft') return 'sm-badge sm-badge--yellow';
  return 'sm-badge sm-badge--red';
}

export function requestPriorityLabel(priority: ImportPriority) {
  const labels: Record<ImportPriority, string> = {
    low: 'Thấp',
    medium: 'Trung bình',
    high: 'Cao',
    urgent: 'Khẩn cấp',
  };
  return labels[priority];
}

export function requestPriorityBadge(priority: ImportPriority) {
  if (priority === 'urgent') return 'sm-badge sm-badge--red';
  if (priority === 'high') return 'sm-badge sm-badge--yellow';
  if (priority === 'medium') return 'sm-badge sm-badge--blue';
  return 'sm-badge sm-badge--gray';
}

export function importRequestStatusLabel(status: ImportRequestStatus) {
  const labels: Record<ImportRequestStatus, string> = {
    pending: 'Chờ duyệt',
    approved: 'Đã duyệt',
    rejected: 'Từ chối',
    completed: 'Đã nhận hàng',
  };
  return labels[status];
}

export function importRequestStatusBadge(status: ImportRequestStatus) {
  if (status === 'completed') return 'sm-badge sm-badge--green';
  if (status === 'approved') return 'sm-badge sm-badge--blue';
  if (status === 'rejected') return 'sm-badge sm-badge--red';
  return 'sm-badge sm-badge--yellow';
}

export function transferStatusLabel(status: TransferRequestStatus) {
  const labels: Record<TransferRequestStatus, string> = {
    draft: 'Nháp',
    scheduled: 'Đã lên lịch',
    in_transit: 'Đang vận chuyển',
    completed: 'Hoàn tất',
    cancelled: 'Đã hủy',
  };
  return labels[status];
}

export function transferStatusBadge(status: TransferRequestStatus) {
  if (status === 'completed') return 'sm-badge sm-badge--green';
  if (status === 'scheduled') return 'sm-badge sm-badge--blue';
  if (status === 'in_transit') return 'sm-badge sm-badge--yellow';
  if (status === 'cancelled') return 'sm-badge sm-badge--red';
  return 'sm-badge sm-badge--gray';
}

export function operationKpiStatusBadge(status: OperationKpiStatus) {
  if (status === 'good') return 'sm-badge sm-badge--green';
  if (status === 'warning') return 'sm-badge sm-badge--yellow';
  return 'sm-badge sm-badge--red';
}

export function operationKpiStatusLabel(status: OperationKpiStatus) {
  const labels: Record<OperationKpiStatus, string> = {
    good: 'Đạt',
    warning: 'Cần theo dõi',
    bad: 'Rủi ro',
  };
  return labels[status];
}

export function policyStatusBadge(status: PolicyStatus) {
  if (status === 'active') return 'sm-badge sm-badge--green';
  if (status === 'draft') return 'sm-badge sm-badge--yellow';
  if (status === 'archived') return 'sm-badge sm-badge--gray';
  return 'sm-badge sm-badge--red';
}

export function policyStatusLabel(status: PolicyStatus) {
  const labels: Record<PolicyStatus, string> = {
    active: 'Đang áp dụng',
    inactive: 'Tạm tắt',
    draft: 'Nháp',
    archived: 'Lưu trữ',
  };
  return labels[status];
}

export function clampPercent(value: number) {
  return Math.max(0, Math.min(100, value));
}
