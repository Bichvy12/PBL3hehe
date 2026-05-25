import { OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import { formatDateTime, policyStatusBadge, policyStatusLabel } from '../utils';

const availablePermissions = [
  'POS_SELL',
  'ONLINE_ORDER_PROCESS',
  'SHIFT_MANAGE',
  'BRANCH_EMPLOYEE_MANAGE',
  'BRANCH_ORDER_VIEW',
  'BRANCH_MENU_CONFIG',
  'BRANCH_INVENTORY_REQUEST',
  'CHAIN_BRANCH_MANAGE',
  'MASTER_MENU_MANAGE',
  'SUPPLY_APPROVE',
  'STRATEGIC_REPORT_VIEW',
  'ACCESS_POLICY_MANAGE',
];

export function OperationsDirectorAccessPolicyPage() {
  const rolePolicies = useOperationsDirectorStore((state) => state.rolePolicies);
  const processPolicies = useOperationsDirectorStore((state) => state.processPolicies);
  const updateRolePolicy = useOperationsDirectorStore((state) => state.updateRolePolicy);
  const updateProcessPolicy = useOperationsDirectorStore((state) => state.updateProcessPolicy);

  const handlePermissionToggle = (policyId: string, permission: string) => {
    const policy = rolePolicies.find((item) => item.id === policyId);
    if (!policy) return;
    const permissions = policy.permissions.includes(permission)
      ? policy.permissions.filter((item) => item !== permission)
      : [...policy.permissions, permission];
    void updateRolePolicy(policyId, { permissions });
  };

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Access policy"
        title="Quản lý phân quyền & chính sách"
        description="Thiết lập quyền người dùng và chuẩn hóa quy trình vận hành cấp chuỗi."
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard label="Vai trò" value={rolePolicies.length} hint="Nhóm quyền nội bộ" icon="ti-id-badge" />
        <OperationsDirectorStatCard label="Permission" value={availablePermissions.length} hint="Ma trận quyền chuẩn" icon="ti-lock" />
        <OperationsDirectorStatCard label="SOP" value={processPolicies.length} hint="Quy trình vận hành" icon="ti-clipboard" />
        <OperationsDirectorStatCard label="SOP active" value={processPolicies.filter((policy) => policy.status === 'active').length} hint="Đang áp dụng" icon="ti-check" />
      </div>

      <OperationsDirectorSection title="Phân quyền người dùng" description="Bật/tắt permission và lưu qua API (Operations Catalog).">
        <div className="sm-list">
          {rolePolicies.map((policy) => (
            <article className="sm-list-item" key={policy.id}>
              <div className="sm-toolbar">
                <div>
                  <p className="sm-list-item__title">{policy.roleName}</p>
                  <p className="sm-list-item__meta">{policy.description}</p>
                </div>
                <button className="sm-btn sm-btn--secondary" type="button" onClick={() => { void updateRolePolicy(policy.id, { status: policy.status === 'active' ? 'inactive' : 'active' }); }}>{policy.status === 'active' ? 'Tạm tắt role' : 'Kích hoạt role'}</button>
              </div>
              <div className="operations-director-policy-permissions">
                {availablePermissions.map((permission) => (
                  <label className="operations-director-checkbox-pill" key={permission}>
                    <input type="checkbox" checked={policy.permissions.includes(permission)} onChange={() => handlePermissionToggle(policy.id, permission)} />
                    {permission}
                  </label>
                ))}
              </div>
            </article>
          ))}
        </div>
      </OperationsDirectorSection>

      <OperationsDirectorSection title="Quy trình vận hành SOP" description="Theo dõi version, trạng thái và kích hoạt/lưu trữ quy trình.">
        <div className="sm-list">
          {processPolicies.map((policy) => (
            <article className="sm-list-item" key={policy.id}>
              <div className="sm-toolbar" style={{ marginBottom: 0 }}>
                <div>
                  <p className="sm-list-item__title">{policy.code} • {policy.name}</p>
                  <p className="sm-list-item__meta">{policy.description}</p>
                  <p className="sm-list-item__meta">Version {policy.version} • cập nhật {formatDateTime(policy.updatedAt)}</p>
                </div>
                <div className="sm-filter-row">
                  <span className={policyStatusBadge(policy.status)}>{policyStatusLabel(policy.status)}</span>
                  <button className="sm-btn sm-btn--secondary" type="button" onClick={() => { void updateProcessPolicy(policy.id, { status: policy.status === 'active' ? 'archived' : 'active' }); }}>{policy.status === 'active' ? 'Lưu trữ' : 'Kích hoạt'}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </OperationsDirectorSection>
    </div>
  );
}
