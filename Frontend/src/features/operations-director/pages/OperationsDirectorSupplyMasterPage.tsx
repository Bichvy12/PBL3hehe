import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';

type SupplyTab = 'ingredients' | 'suppliers' | 'bom' | 'branch_inventory' | 'transfers';

export function OperationsDirectorSupplyMasterPage() {
  const ingredients = useOperationsDirectorStore((state) => state.ingredients);
  const suppliers = useOperationsDirectorStore((state) => state.suppliers);
  const bomItems = useOperationsDirectorStore((state) => state.bomItems);
  const masterMenuItems = useOperationsDirectorStore((state) => state.masterMenuItems);
  const branchInventoryMatrix = useOperationsDirectorStore((state) => state.branchInventoryMatrix);
  const transferRequests = useOperationsDirectorStore((state) => state.transferRequests);
  const addIngredient = useOperationsDirectorStore((state) => state.addIngredient);
  const updateIngredient = useOperationsDirectorStore((state) => state.updateIngredient);
  const addSupplier = useOperationsDirectorStore((state) => state.addSupplier);
  const updateSupplier = useOperationsDirectorStore((state) => state.updateSupplier);
  const addBomItem = useOperationsDirectorStore((state) => state.addBomItem);
  const updateBomItem = useOperationsDirectorStore((state) => state.updateBomItem);

  const [tab, setTab] = useState<SupplyTab>('ingredients');
  const [keyword, setKeyword] = useState('');
  const [ingredientForm, setIngredientForm] = useState({ code: '', name: '', category: '', unit: 'kg', safetyStock: '', defaultSupplierId: '' });
  const [supplierForm, setSupplierForm] = useState({ name: '', phone: '', email: '', address: '', rating: '4.5', leadTimeDays: '2' });
  const [bomForm, setBomForm] = useState({ productId: '', ingredientId: '', quantity: '', unit: 'kg', wastageRate: '2' });

  const normalizedKeyword = keyword.trim().toLowerCase();
  const visibleIngredients = ingredients.filter((item) => !normalizedKeyword || `${item.code} ${item.name} ${item.category}`.toLowerCase().includes(normalizedKeyword));
  const visibleSuppliers = suppliers.filter((item) => !normalizedKeyword || `${item.name} ${item.email}`.toLowerCase().includes(normalizedKeyword));
  const visibleBom = bomItems.filter((item) => !normalizedKeyword || `${item.productName} ${item.ingredientName}`.toLowerCase().includes(normalizedKeyword));

  const visibleMatrix = useMemo(() => {
    if (!branchInventoryMatrix || !branchInventoryMatrix.matrix) return [];
    return branchInventoryMatrix.matrix.filter((item: any) =>
      !normalizedKeyword || item.ingredientName.toLowerCase().includes(normalizedKeyword)
    );
  }, [branchInventoryMatrix, normalizedKeyword]);

  const visibleTransfers = useMemo(() => {
    return transferRequests.filter((item: any) =>
      !normalizedKeyword ||
      `${item.ingredientName} ${item.fromBranchName} ${item.toBranchName}`.toLowerCase().includes(normalizedKeyword)
    );
  }, [transferRequests, normalizedKeyword]);

  const supplierCount = suppliers.length;
  const avgLeadDays = supplierCount
    ? Math.round(suppliers.reduce((sum, item) => sum + item.leadTimeDays, 0) / supplierCount)
    : 0;
  const avgRatingDisplay = supplierCount
    ? (suppliers.reduce((sum, item) => sum + item.rating, 0) / supplierCount).toFixed(1)
    : '—';

  const handleAddIngredient = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const safetyStock = Number(ingredientForm.safetyStock);
    if (!ingredientForm.name.trim() || !ingredientForm.code.trim()) {
      window.alert('Vui lòng nhập mã và tên nguyên liệu.');
      return;
    }
    if (safetyStock <= 0) {
      window.alert('Tồn an toàn phải lớn hơn 0.');
      return;
    }
    const ok = await addIngredient({
      code: ingredientForm.code.trim(),
      name: ingredientForm.name.trim(),
      category: ingredientForm.category.trim() || 'Khác',
      unit: ingredientForm.unit.trim() || 'kg',
      safetyStock,
      status: 'active',
      defaultSupplierId: ingredientForm.defaultSupplierId || undefined,
    });
    if (ok) {
      setIngredientForm({ code: '', name: '', category: '', unit: 'kg', safetyStock: '', defaultSupplierId: '' });
    }
  };

  const handleAddSupplier = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const rating = Number(supplierForm.rating);
    const leadTimeDays = Number(supplierForm.leadTimeDays);
    if (!supplierForm.name.trim()) {
      window.alert('Vui lòng nhập tên nhà cung cấp.');
      return;
    }
    if (rating <= 0 || leadTimeDays <= 0) {
      window.alert('Rating và lead time phải lớn hơn 0.');
      return;
    }
    const ok = await addSupplier({
      name: supplierForm.name.trim(),
      phone: supplierForm.phone.trim(),
      email: supplierForm.email.trim(),
      address: supplierForm.address.trim(),
      rating,
      status: 'active',
      leadTimeDays,
    });
    if (ok) {
      setSupplierForm({ name: '', phone: '', email: '', address: '', rating: '4.5', leadTimeDays: '2' });
    }
  };

  const handleAddBom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const product = masterMenuItems.find((item) => item.id === bomForm.productId);
    const ingredient = ingredients.find((item) => item.id === bomForm.ingredientId);
    const quantity = Number(bomForm.quantity);
    const wastageRate = Number(bomForm.wastageRate);
    if (!product || !ingredient) {
      window.alert('Vui lòng chọn món và nguyên liệu.');
      return;
    }
    if (quantity <= 0) {
      window.alert('Định mức phải lớn hơn 0.');
      return;
    }
    const ok = await addBomItem({
      productId: product.id,
      productName: product.name,
      ingredientId: ingredient.id,
      ingredientName: ingredient.name,
      quantity,
      unit: bomForm.unit.trim() || ingredient.unit,
      wastageRate,
    });
    if (ok) {
      setBomForm({ productId: '', ingredientId: '', quantity: '', unit: 'kg', wastageRate: '2' });
    }
  };

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Supply master"
        title="Quản lý cung ứng & nguyên liệu cấp chuỗi"
        description="Chuẩn hóa danh mục nguyên liệu, nhà cung cấp và định mức tiêu hao BOM cho toàn hệ thống."
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard label="Nguyên liệu" value={ingredients.length} hint={`${ingredients.filter((item) => item.status === 'active').length} đang dùng`} icon="ti-package" />
        <OperationsDirectorStatCard label="Nhà cung cấp" value={suppliers.length} hint={`${suppliers.filter((item) => item.status === 'active').length} hoạt động`} icon="ti-truck" />
        <OperationsDirectorStatCard label="BOM" value={bomItems.length} hint="Định mức tiêu hao" icon="ti-layout-list-thumb" />
        <OperationsDirectorStatCard label="Lead time TB" value={supplierCount ? `${avgLeadDays} ngày` : '—'} hint="Theo supplier active" icon="ti-timer" />
        <OperationsDirectorStatCard label="Rating TB" value={avgRatingDisplay} hint="Đánh giá NCC" icon="ti-star" />
      </div>

      <div className="operations-director-tab-row">
        <button className={`operations-director-tab${tab === 'ingredients' ? ' operations-director-tab--active' : ''}`} type="button" onClick={() => setTab('ingredients')}>Nguyên liệu</button>
        <button className={`operations-director-tab${tab === 'suppliers' ? ' operations-director-tab--active' : ''}`} type="button" onClick={() => setTab('suppliers')}>Nhà cung cấp</button>
        <button className={`operations-director-tab${tab === 'bom' ? ' operations-director-tab--active' : ''}`} type="button" onClick={() => setTab('bom')}>BOM</button>
        <button className={`operations-director-tab${tab === 'branch_inventory' ? ' operations-director-tab--active' : ''}`} type="button" onClick={() => setTab('branch_inventory')}>Tồn kho liên chi nhánh</button>
        <button className={`operations-director-tab${tab === 'transfers' ? ' operations-director-tab--active' : ''}`} type="button" onClick={() => setTab('transfers')}>Lịch điều phối</button>
      </div>

      <OperationsDirectorSection title="Bộ lọc dữ liệu" description="Tìm nhanh theo tên/mã ở từng nhóm dữ liệu.">
        <div className="sm-toolbar" style={{ marginBottom: 0 }}>
          <input className="sm-input" placeholder="Tìm kiếm" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          <button className="sm-btn sm-btn--secondary" type="button" onClick={() => setKeyword('')}>Đặt lại</button>
        </div>
      </OperationsDirectorSection>

      {tab === 'ingredients' ? (
        <OperationsDirectorSection title="Danh mục nguyên liệu" description="Quản lý mã nguyên liệu, tồn an toàn và nhà cung cấp mặc định.">
          <form className="sm-form-grid" onSubmit={handleAddIngredient} style={{ marginBottom: 18 }}>
            <label className="sm-form-field"><span>Mã</span><input className="sm-input" value={ingredientForm.code} onChange={(event) => setIngredientForm({ ...ingredientForm, code: event.target.value })} /></label>
            <label className="sm-form-field"><span>Tên nguyên liệu</span><input className="sm-input" value={ingredientForm.name} onChange={(event) => setIngredientForm({ ...ingredientForm, name: event.target.value })} /></label>
            <label className="sm-form-field"><span>Nhóm</span><input className="sm-input" value={ingredientForm.category} onChange={(event) => setIngredientForm({ ...ingredientForm, category: event.target.value })} /></label>
            <label className="sm-form-field"><span>Đơn vị</span><input className="sm-input" value={ingredientForm.unit} onChange={(event) => setIngredientForm({ ...ingredientForm, unit: event.target.value })} /></label>
            <label className="sm-form-field"><span>Tồn an toàn</span><input className="sm-input" type="number" min="1" value={ingredientForm.safetyStock} onChange={(event) => setIngredientForm({ ...ingredientForm, safetyStock: event.target.value })} /></label>
            <label className="sm-form-field"><span>NCC mặc định</span><select className="sm-select" value={ingredientForm.defaultSupplierId} onChange={(event) => setIngredientForm({ ...ingredientForm, defaultSupplierId: event.target.value })}><option value="">Chưa chọn</option>{suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></label>
            <div className="operations-director-form-actions"><button className="sm-btn sm-btn--primary" type="submit">Thêm nguyên liệu</button></div>
          </form>
          <div className="sm-table-wrap"><table className="sm-table"><thead><tr><th>Nguyên liệu</th><th>Nhóm</th><th>Tồn an toàn</th><th>NCC mặc định</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{visibleIngredients.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><div className="sm-muted">{item.code}</div></td><td>{item.category}</td><td>{item.safetyStock} {item.unit}</td><td>{suppliers.find((supplier) => supplier.id === item.defaultSupplierId)?.name ?? '—'}</td><td><span className={item.status === 'active' ? 'sm-badge sm-badge--green' : 'sm-badge sm-badge--red'}>{item.status === 'active' ? 'Đang dùng' : 'Tạm tắt'}</span></td><td><button className="sm-btn sm-btn--secondary" type="button" onClick={() => { void updateIngredient(item.id, { status: item.status === 'active' ? 'inactive' : 'active' }); }}>{item.status === 'active' ? 'Tạm tắt' : 'Kích hoạt'}</button></td></tr>)}</tbody></table></div>
        </OperationsDirectorSection>
      ) : null}

      {tab === 'suppliers' ? (
        <OperationsDirectorSection title="Nhà cung cấp" description="Theo dõi rating, lead time và trạng thái nhà cung cấp.">
          <form className="sm-form-grid" onSubmit={handleAddSupplier} style={{ marginBottom: 18 }}>
            <label className="sm-form-field"><span>Tên NCC</span><input className="sm-input" value={supplierForm.name} onChange={(event) => setSupplierForm({ ...supplierForm, name: event.target.value })} /></label>
            <label className="sm-form-field"><span>SĐT</span><input className="sm-input" value={supplierForm.phone} onChange={(event) => setSupplierForm({ ...supplierForm, phone: event.target.value })} /></label>
            <label className="sm-form-field"><span>Email</span><input className="sm-input" value={supplierForm.email} onChange={(event) => setSupplierForm({ ...supplierForm, email: event.target.value })} /></label>
            <label className="sm-form-field"><span>Địa chỉ</span><input className="sm-input" value={supplierForm.address} onChange={(event) => setSupplierForm({ ...supplierForm, address: event.target.value })} /></label>
            <label className="sm-form-field"><span>Rating</span><input className="sm-input" type="number" min="1" step="0.1" value={supplierForm.rating} onChange={(event) => setSupplierForm({ ...supplierForm, rating: event.target.value })} /></label>
            <label className="sm-form-field"><span>Lead time ngày</span><input className="sm-input" type="number" min="1" value={supplierForm.leadTimeDays} onChange={(event) => setSupplierForm({ ...supplierForm, leadTimeDays: event.target.value })} /></label>
            <div className="operations-director-form-actions"><button className="sm-btn sm-btn--primary" type="submit">Thêm NCC</button></div>
          </form>
          <div className="sm-table-wrap"><table className="sm-table"><thead><tr><th>Nhà cung cấp</th><th>Liên hệ</th><th>Rating</th><th>Lead time</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{visibleSuppliers.map((supplier) => <tr key={supplier.id}><td><strong>{supplier.name}</strong><div className="sm-muted">{supplier.address}</div></td><td>{supplier.phone}<div className="sm-muted">{supplier.email}</div></td><td>{supplier.rating.toFixed(1)}/5</td><td>{supplier.leadTimeDays} ngày</td><td><span className={supplier.status === 'active' ? 'sm-badge sm-badge--green' : 'sm-badge sm-badge--red'}>{supplier.status === 'active' ? 'Đang hoạt động' : 'Tạm tắt'}</span></td><td><button className="sm-btn sm-btn--secondary" type="button" onClick={() => { void updateSupplier(supplier.id, { status: supplier.status === 'active' ? 'inactive' : 'active' }); }}>{supplier.status === 'active' ? 'Tạm tắt' : 'Kích hoạt'}</button></td></tr>)}</tbody></table></div>
        </OperationsDirectorSection>
      ) : null}

      {tab === 'bom' ? (
        <OperationsDirectorSection title="Định mức tiêu hao BOM" description="Quy định nguyên liệu tiêu hao cho từng món master.">
          <form className="sm-form-grid" onSubmit={handleAddBom} style={{ marginBottom: 18 }}>
            <label className="sm-form-field"><span>Món</span><select className="sm-select" value={bomForm.productId} onChange={(event) => setBomForm({ ...bomForm, productId: event.target.value })}><option value="">Chọn món</option>{masterMenuItems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label className="sm-form-field"><span>Nguyên liệu</span><select className="sm-select" value={bomForm.ingredientId} onChange={(event) => setBomForm({ ...bomForm, ingredientId: event.target.value })}><option value="">Chọn nguyên liệu</option>{ingredients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label className="sm-form-field"><span>Định mức</span><input className="sm-input" type="number" min="0.01" step="0.01" value={bomForm.quantity} onChange={(event) => setBomForm({ ...bomForm, quantity: event.target.value })} /></label>
            <label className="sm-form-field"><span>Đơn vị</span><input className="sm-input" value={bomForm.unit} onChange={(event) => setBomForm({ ...bomForm, unit: event.target.value })} /></label>
            <label className="sm-form-field"><span>Hao hụt (%)</span><input className="sm-input" type="number" min="0" step="0.1" value={bomForm.wastageRate} onChange={(event) => setBomForm({ ...bomForm, wastageRate: event.target.value })} /></label>
            <div className="operations-director-form-actions"><button className="sm-btn sm-btn--primary" type="submit">Thêm BOM</button></div>
          </form>
          <div className="sm-table-wrap"><table className="sm-table"><thead><tr><th>Món</th><th>Nguyên liệu</th><th>Định mức</th><th>Hao hụt</th><th>Thao tác</th></tr></thead><tbody>{visibleBom.map((item) => <tr key={item.id}><td><strong>{item.productName}</strong></td><td>{item.ingredientName}</td><td>{item.quantity} {item.unit}</td><td>{item.wastageRate}%</td><td><button className="sm-btn sm-btn--secondary" type="button" onClick={() => { void updateBomItem(item.id, { wastageRate: item.wastageRate + 0.5 }); }}>+0.5% hao hụt</button></td></tr>)}</tbody></table></div>
        </OperationsDirectorSection>
      ) : null}

      {tab === 'branch_inventory' ? (
        <OperationsDirectorSection title="Đối chiếu tồn kho liên chi nhánh" description="Bảng đối soát tồn kho nguyên liệu thời gian thực trên toàn chuỗi cửa hàng.">
          {(!branchInventoryMatrix || !branchInventoryMatrix.branches || branchInventoryMatrix.branches.length === 0) ? (
            <div style={{ padding: 32, textAlign: 'center' }}>
              <span className="sm-muted">Đang tải dữ liệu đối soát...</span>
            </div>
          ) : (
            <div className="sm-table-wrap">
              <table className="sm-table">
                <thead>
                  <tr>
                    <th>Nguyên liệu</th>
                    <th>Tồn an toàn (Min)</th>
                    {branchInventoryMatrix.branches.map((b: any) => (
                      <th key={b.branchID}>{b.name || b.branchID}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleMatrix.map((item: any) => (
                    <tr key={item.ingredientID}>
                      <td><strong>{item.ingredientName}</strong></td>
                      <td>{item.minStockLevel} {item.unit}</td>
                      {branchInventoryMatrix.branches.map((b: any) => {
                        const brData = item.branches.find((br: any) => br.branchID === b.branchID);
                        const qty = brData ? brData.quantity : 0;
                        const status = brData ? brData.status : 'none';
                        return (
                          <td key={b.branchID}>
                            <span className={
                              status === 'out' ? 'sm-badge sm-badge--red'
                                : status === 'low' ? 'sm-badge sm-badge--yellow'
                                : status === 'ok' ? 'sm-badge sm-badge--green'
                                : 'sm-badge sm-badge--gray'
                            }>
                              {qty} {item.unit}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </OperationsDirectorSection>
      ) : null}

      {tab === 'transfers' ? (
        <OperationsDirectorSection title="Lịch điều phối toàn chuỗi" description="Theo dõi các lịch điều chuyển nguyên vật liệu giữa các chi nhánh.">
          {transferRequests.length === 0 ? (
            <p className="sm-muted">Chưa có lịch điều phối nào được tạo.</p>
          ) : (
            <div className="sm-table-wrap">
              <table className="sm-table">
                <thead>
                  <tr>
                    <th>Lịch điều phối</th>
                    <th>Chi nhánh nguồn</th>
                    <th>Chi nhánh nhận</th>
                    <th>Ngày hẹn</th>
                    <th>Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTransfers.map((request) => (
                    <tr key={request.id}>
                      <td>
                        <strong>{request.ingredientName}</strong>
                        <div className="sm-muted">{request.quantity} {request.unit}</div>
                      </td>
                      <td>{request.fromBranchName}</td>
                      <td>{request.toBranchName}</td>
                      <td>{request.scheduledDate.slice(0, 10)}</td>
                      <td>
                        <span className={
                          request.status === 'completed' ? 'sm-badge sm-badge--green'
                            : request.status === 'scheduled' ? 'sm-badge sm-badge--blue'
                            : request.status === 'in_transit' ? 'sm-badge sm-badge--yellow'
                            : 'sm-badge sm-badge--red'
                        }>
                          {request.status === 'scheduled' ? 'Đã lên lịch'
                            : request.status === 'in_transit' ? 'Đang giao'
                            : request.status === 'completed' ? 'Hoàn tất'
                            : 'Đã hủy'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </OperationsDirectorSection>
      ) : null}
    </div>
  );
}
