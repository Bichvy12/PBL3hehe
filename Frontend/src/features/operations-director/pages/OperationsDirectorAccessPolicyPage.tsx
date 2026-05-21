import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import { formatDate, formatDateTime, policyStatusBadge, policyStatusLabel } from '../utils';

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
  const pricingPolicies = useOperationsDirectorStore((state) => state.pricingPolicies);
  const processPolicies = useOperationsDirectorStore((state) => state.processPolicies);
  const updateRolePolicy = useOperationsDirectorStore((state) => state.updateRolePolicy);
  const updatePricingPolicy = useOperationsDirectorStore((state) => state.updatePricingPolicy);
  const updateProcessPolicy = useOperationsDirectorStore((state) => state.updateProcessPolicy);

  const [pricingForm, setPricingForm] = useState({ policyId: '', taxRate: '8', serviceFeeRate: '2', effectiveFrom: new Date().toISOString().slice(0, 10) });

  useEffect(() => {
    const first = pricingPolicies[0];
    if (!first) {
      setPricingForm({
        policyId: '',
        taxRate: '8',
        serviceFeeRate: '2',
        effectiveFrom: new Date().toISOString().slice(0, 10),
      });
      return;
    }
    setPricingForm((prev) => {
      const stillValid = pricingPolicies.some((p) => p.id === prev.policyId);
      if (stillValid && prev.policyId) return prev;
      return {
        policyId: first.id,
        taxRate: String(first.taxRate),
        serviceFeeRate: String(first.serviceFeeRate),
        effectiveFrom: first.effectiveFrom,
      };
    });
  }, [pricingPolicies]);

  const activePricing = pricingPolicies.find((policy) => policy.id === pricingForm.policyId) ?? pricingPolicies[0];

  const handlePermissionToggle = (policyId: string, permission: string) => {
    const policy = rolePolicies.find((item) => item.id === policyId);
    if (!policy) return;
    const permissions = policy.permissions.includes(permission)
      ? policy.permissions.filter((item) => item !== permission)
      : [...policy.permissions, permission];
    void updateRolePolicy(policyId, { permissions });
  };

  const handlePricingSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const taxRate = Number(pricingForm.taxRate);
    const serviceFeeRate = Number(pricingForm.serviceFeeRate);
    if (!activePricing) {
      window.alert('Chưa có chính sách giá trên máy chủ. Chạy migration / seed hoặc tạo policy trước.');
      return;
    }
    if (taxRate < 0 || serviceFeeRate < 0) {
      window.alert('Thuế và phí dịch vụ không được âm.');
      return;
    }
    await updatePricingPolicy(activePricing.id, { taxRate, serviceFeeRate, effectiveFrom: pricingForm.effectiveFrom });
  };

  const handleSelectPricing = (policyId: string) => {
    const policy = pricingPolicies.find((item) => item.id === policyId);
    if (!policy) return;
    setPricingForm({ policyId: policy.id, taxRate: String(policy.taxRate), serviceFeeRate: String(policy.serviceFeeRate), effectiveFrom: policy.effectiveFrom });
  };

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Access policy"
        title="Quản lý phân quyền & chính sách"
        description="Thiết lập quyền người dùng, chính sách giá/thuế/phí và chuẩn hóa quy trình vận hành cấp chuỗi."
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard label="Vai trò" value={rolePolicies.length} hint="Nhóm quyền nội bộ" icon="ti-id-badge" />
        <OperationsDirectorStatCard label="Permission" value={availablePermissions.length} hint="Ma trận quyền chuẩn" icon="ti-lock" />
        <OperationsDirectorStatCard label="Chính sách giá" value={pricingPolicies.length} hint="Thuế/phí dịch vụ" icon="ti-money" />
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

      <div className="sm-grid sm-grid--two">
        <OperationsDirectorSection title="Chính sách giá / thuế / phí" description="Cập nhật VAT, service fee và ngày hiệu lực cho từng chính sách.">
          <form className="sm-form-grid" onSubmit={handlePricingSubmit}>
            <label className="sm-form-field sm-form-field--full"><span>Chính sách</span><select className="sm-select" disabled={!pricingPolicies.length} value={pricingForm.policyId} onChange={(event) => handleSelectPricing(event.target.value)}>{pricingPolicies.map((policy) => <option key={policy.id} value={policy.id}>{policy.name}</option>)}</select></label>
            <label className="sm-form-field"><span>Tax rate (%)</span><input className="sm-input" type="number" min="0" step="0.1" disabled={!activePricing} value={pricingForm.taxRate} onChange={(event) => setPricingForm({ ...pricingForm, taxRate: event.target.value })} /></label>
            <label className="sm-form-field"><span>Service fee (%)</span><input className="sm-input" type="number" min="0" step="0.1" disabled={!activePricing} value={pricingForm.serviceFeeRate} onChange={(event) => setPricingForm({ ...pricingForm, serviceFeeRate: event.target.value })} /></label>
            <label className="sm-form-field"><span>Hiệu lực từ</span><input className="sm-input" type="date" disabled={!activePricing} value={pricingForm.effectiveFrom} onChange={(event) => setPricingForm({ ...pricingForm, effectiveFrom: event.target.value })} /></label>
            <div className="operations-director-form-actions"><button className="sm-btn sm-btn--primary" type="submit" disabled={!activePricing}>Cập nhật chính sách</button></div>
          </form>
          <div className="sm-list" style={{ marginTop: 18 }}>
            {pricingPolicies.map((policy) => <article className="sm-list-item" key={policy.id}><div className="sm-toolbar" style={{ marginBottom: 0 }}><div><p className="sm-list-item__title">{policy.name}</p><p className="sm-list-item__meta">VAT {policy.taxRate}% • Fee {policy.serviceFeeRate}% • từ {formatDate(policy.effectiveFrom)}</p></div><span className={policy.status === 'active' ? 'sm-badge sm-badge--green' : 'sm-badge sm-badge--gray'}>{policy.status === 'active' ? 'Đang áp dụng' : 'Tạm tắt'}</span></div></article>)}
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
    </div>
  );
}
