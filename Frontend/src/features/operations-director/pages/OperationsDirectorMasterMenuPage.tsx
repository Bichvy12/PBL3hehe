import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import axiosClient from '../../../api/axiosClient';
import { OperationsDirectorEmptyState, OperationsDirectorPageHeading, OperationsDirectorSection, OperationsDirectorStatCard } from '../components/OperationsDirectorPrimitives';
import { useOperationsDirectorStore } from '../store/operationsDirectorStore';
import type { MasterCombo, MasterMenuItem, MasterMenuStatus } from '../types';
import { formatDateTime, formatVnd, menuStatusBadge, menuStatusLabel } from '../utils';

type MenuTab = 'all' | 'single' | 'combo' | 'draft' | 'inactive';

type MenuFormState = {
  id?: string;
  sku: string;
  name: string;
  category: string;
  description: string;
  basePrice: string;
  image: string;
  status: MasterMenuStatus;
  taxRate: string;
  serviceFeeRate: string;
  availableBranches: string;
  isCombo: boolean;
};

const emptyMenuForm: MenuFormState = {
  sku: '',
  name: '',
  category: 'burger',
  description: '',
  basePrice: '',
  image: '/images/Products/food1.jpg',
  status: 'active',
  taxRate: '0',
  serviceFeeRate: '0',
  availableBranches: '5',
  isCombo: false,
};

export function OperationsDirectorMasterMenuPage() {
  const masterMenuItems = useOperationsDirectorStore((state) => state.masterMenuItems);
  const combos = useOperationsDirectorStore((state) => state.combos);
  const menuSync = useOperationsDirectorStore((state) => state.menuSync);
  const addMenuItem = useOperationsDirectorStore((state) => state.addMenuItem);
  const updateMenuItem = useOperationsDirectorStore((state) => state.updateMenuItem);
  const deleteOrDeactivateMenuItem = useOperationsDirectorStore((state) => state.deleteOrDeactivateMenuItem);
  const updateMenuPrice = useOperationsDirectorStore((state) => state.updateMenuPrice);
  const syncMenuToBranches = useOperationsDirectorStore((state) => state.syncMenuToBranches);
  const addCombo = useOperationsDirectorStore((state) => state.addCombo);
  const updateCombo = useOperationsDirectorStore((state) => state.updateCombo);

  const categories = useOperationsDirectorStore((state) => state.categories);
  const addCategory = useOperationsDirectorStore((state) => state.addCategory);
  const updateCategory = useOperationsDirectorStore((state) => state.updateCategory);
  const deleteCategory = useOperationsDirectorStore((state) => state.deleteCategory);

  const [tab, setTab] = useState<MenuTab>('all');
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<MenuFormState>(emptyMenuForm);
  const [comboName, setComboName] = useState('');
  const [comboPrice, setComboPrice] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      const res = await axiosClient.post<{ ok: boolean; url: string }>('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      if (res.data && res.data.ok) {
        setForm(prev => ({ ...prev, image: res.data.url }));
      } else {
        window.alert('Upload ảnh thất bại.');
      }
    } catch (err: any) {
      console.error(err);
      window.alert(err.response?.data?.message || 'Có lỗi xảy ra khi upload ảnh.');
    } finally {
      setUploading(false);
    }
  };

  const handleOpenCreateForm = () => {
    setForm({
      ...emptyMenuForm,
      category: categories[0]?.categoryName ?? '',
    });
    setIsFormOpen(true);
  };
  const filteredItems = masterMenuItems.filter((item) => {
    const keyword = search.trim().toLowerCase();
    const matchesKeyword = !keyword || `${item.name} ${item.sku}`.toLowerCase().includes(keyword);
    const matchesTab = tab === 'all'
      || (tab === 'single' && !item.isCombo)
      || (tab === 'combo' && item.isCombo)
      || (tab === 'draft' && item.status === 'draft')
      || (tab === 'inactive' && item.status === 'inactive');
    return matchesKeyword && matchesTab;
  });

  const handleEdit = (item: MasterMenuItem) => {
    setForm({
      id: item.id,
      sku: item.sku,
      name: item.name,
      category: item.category,
      description: item.description,
      basePrice: String(item.basePrice),
      image: item.image,
      status: item.status,
      taxRate: String(item.taxRate),
      serviceFeeRate: String(item.serviceFeeRate),
      availableBranches: String(item.availableBranches),
      isCombo: item.isCombo,
    });
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setForm(emptyMenuForm);
    setIsFormOpen(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(form.basePrice);
    const taxRate = Number(form.taxRate);
    const serviceFeeRate = Number(form.serviceFeeRate);
    const availableBranches = Number(form.availableBranches);

    if (!form.name.trim() || !form.sku.trim()) {
      window.alert('Vui lòng nhập SKU và tên món.');
      return;
    }

    if (price <= 0) {
      window.alert('Giá bán phải lớn hơn 0.');
      return;
    }

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      category: form.category,
      description: form.description.trim(),
      basePrice: price,
      image: form.image.trim() || '/images/Products/food1.jpg',
      status: form.status,
      taxRate,
      serviceFeeRate,
      availableBranches,
      isCombo: form.isCombo,
    };

    void (async () => {
      if (form.id) await updateMenuItem(form.id, payload);
      else await addMenuItem(payload);
      resetForm();
    })();
  };

  const handleSync = () => {
    void (async () => {
      await syncMenuToBranches();
    })();
  };

  const handleQuickPriceChange = async (item: MasterMenuItem) => {
    const raw = window.prompt(`Nhập giá mới cho ${item.name}`, String(item.basePrice));
    if (raw === null) return;
    const nextPrice = Number(raw);
    if (nextPrice <= 0 || Number.isNaN(nextPrice)) {
      window.alert('Giá bán phải lớn hơn 0.');
      return;
    }
    await updateMenuPrice(item.id, nextPrice);
  };

  const handleAddCombo = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const price = Number(comboPrice);
    if (!comboName.trim()) {
      window.alert('Vui lòng nhập tên combo.');
      return;
    }
    if (price <= 0) {
      window.alert('Giá combo phải lớn hơn 0.');
      return;
    }
    const ok = await addCombo({
      name: comboName.trim(),
      comboPrice: price,
      itemIds: masterMenuItems.slice(0, 3).map((item) => item.id),
      status: 'draft',
      description: 'Combo mới được tạo ở cấp chuỗi, cần hoàn thiện thành phần trước khi kích hoạt.',
    });
    if (ok) {
      setComboName('');
      setComboPrice('');
    }
  };

  return (
    <div>
      <OperationsDirectorPageHeading
        eyebrow="Master menu"
        title="Quản lý menu toàn chuỗi"
        description="Tạo món, quản lý giá bán, combo và đồng bộ master menu xuống các chi nhánh."
        action={<button className="sm-btn sm-btn--primary" type="button" onClick={handleOpenCreateForm}><i className="ti-plus" />Tạo món mới</button>}
      />

      <div className="sm-grid sm-grid--stats" style={{ marginBottom: 18 }}>
        <OperationsDirectorStatCard label="Tổng món master" value={masterMenuItems.length} hint="Gồm món lẻ và combo" icon="ti-menu-alt" />
        <OperationsDirectorStatCard label="Đang bán" value={masterMenuItems.filter((item) => item.status === 'active').length} hint="Có thể đồng bộ" icon="ti-check" />
        <OperationsDirectorStatCard label="Combo" value={masterMenuItems.filter((item) => item.isCombo).length + combos.length} hint="Master combo" icon="ti-package" />
        <OperationsDirectorStatCard label="Nháp" value={masterMenuItems.filter((item) => item.status === 'draft').length} hint="Chưa mở bán" icon="ti-pencil" />
        <OperationsDirectorStatCard label="Lần đồng bộ" value={menuSync.status === 'synced' ? 'Đã sync' : 'Chưa sync'} hint={menuSync.lastSyncedAt ? formatDateTime(menuSync.lastSyncedAt) : 'Trong phiên hiện tại'} icon="ti-reload" />
      </div>

      {isFormOpen ? (
        <section className="sm-drawer">
          <div className="sm-drawer__header">
            <div>
              <h2 className="sm-drawer__title">{form.id ? 'Chỉnh sửa món master' : 'Tạo món master'}</h2>
              <p className="sm-muted">Dữ liệu đồng bộ với API Master Menu (Director).</p>
            </div>
            <button className="sm-btn sm-btn--secondary" type="button" onClick={resetForm}>Đóng</button>
          </div>
          <form className="sm-form-grid" onSubmit={handleSubmit}>
            <label className="sm-form-field"><span>SKU</span><input className="sm-input" value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} /></label>
            <label className="sm-form-field"><span>Tên món</span><input className="sm-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label className="sm-form-field">
              <span>Danh mục</span>
              {categories.length === 0 ? (
                <span style={{ color: '#da291c', fontSize: '0.88rem', fontWeight: 800 }}>Vui lòng tạo danh mục trước!</span>
              ) : (
                <select className="sm-select" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  {categories.map((cat) => <option key={cat.id} value={cat.categoryName}>{cat.categoryName}</option>)}
                </select>
              )}
            </label>
            <label className="sm-form-field"><span>Giá bán</span><input className="sm-input" type="number" min="1" value={form.basePrice} onChange={(event) => setForm({ ...form, basePrice: event.target.value })} /></label>
            <label className="sm-form-field"><span>Số chi nhánh áp dụng</span><input className="sm-input" type="number" min="0" value={form.availableBranches} onChange={(event) => setForm({ ...form, availableBranches: event.target.value })} /></label>
            <label className="sm-form-field"><span>Trạng thái</span><select className="sm-select" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as MasterMenuStatus })}><option value="active">Đang bán</option><option value="draft">Nháp</option><option value="inactive">Ngưng bán</option></select></label>
            <div className="sm-form-field sm-form-field--full">
              <span>URL ảnh</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input className="sm-input" style={{ flex: 1 }} value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} />
                <label className="sm-btn sm-btn--secondary" style={{ cursor: 'pointer', margin: 0, padding: '8px 12px', display: 'inline-flex', alignItems: 'center', height: '38px', whiteSpace: 'nowrap' }}>
                  {uploading ? 'Đang tải...' : 'Tải file ảnh'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
                </label>
              </div>
            </div>
            <label className="sm-form-field sm-form-field--full"><span>Mô tả</span><textarea className="sm-textarea" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
            <label className="operations-director-checkbox-pill"><input type="checkbox" checked={form.isCombo} onChange={(event) => setForm({ ...form, isCombo: event.target.checked })} />Là combo</label>
            <div className="operations-director-form-actions"><button className="sm-btn sm-btn--secondary" type="button" onClick={resetForm}>Hủy</button><button className="sm-btn sm-btn--primary" type="submit">Lưu món</button></div>
          </form>
        </section>
      ) : null}

      <OperationsDirectorSection
        title="Danh sách món master"
        description="Quản lý trạng thái, giá bán và phạm vi áp dụng theo chi nhánh."
        action={<button className="sm-btn sm-btn--warning" type="button" onClick={handleSync}><i className="ti-reload" />Đồng bộ menu toàn chuỗi</button>}
      >
        <div className="operations-director-tab-row">
          {[
            ['all', 'Tất cả món'], ['single', 'Món lẻ'], ['combo', 'Combo'], ['draft', 'Nháp'], ['inactive', 'Ngưng bán'],
          ].map(([value, label]) => <button key={value} className={`operations-director-tab${tab === value ? ' operations-director-tab--active' : ''}`} type="button" onClick={() => setTab(value as MenuTab)}>{label}</button>)}
        </div>
        <div className="sm-toolbar"><input className="sm-input" placeholder="Tìm theo tên/SKU" value={search} onChange={(event) => setSearch(event.target.value)} /><button className="sm-btn sm-btn--secondary" type="button" onClick={() => { setSearch(''); setTab('all'); }}>Đặt lại</button></div>
        {filteredItems.length === 0 ? <OperationsDirectorEmptyState message="Không có món phù hợp bộ lọc hiện tại." /> : (
          <div className="sm-table-wrap">
            <table className="sm-table">
              <thead><tr><th>Món</th><th>Danh mục</th><th>Giá bán</th><th>Trạng thái</th><th>Áp dụng</th><th>Cập nhật cuối</th><th>Thao tác</th></tr></thead>
              <tbody>{filteredItems.map((item) => <tr key={item.id}>
                <td><div className="operations-director-menu-item"><img src={item.image} alt={item.name} /><div><strong>{item.name}</strong><div className="sm-muted">{item.sku}</div></div></div></td>
                <td>{item.category}</td>
                <td><strong>{formatVnd(item.basePrice)}</strong></td>
                <td><span className={menuStatusBadge(item.status)}>{menuStatusLabel(item.status)}</span></td>
                <td>{item.availableBranches} chi nhánh</td>
                <td>{formatDateTime(item.updatedAt)}</td>
                <td><div className="sm-filter-row"><button className="sm-btn sm-btn--secondary" type="button" onClick={() => handleEdit(item)}>Sửa</button><button className="sm-btn sm-btn--warning" type="button" onClick={() => { void handleQuickPriceChange(item); }}>Giá</button><button className="sm-btn sm-btn--danger" type="button" onClick={() => { void deleteOrDeactivateMenuItem(item.id); }}>Ngưng bán</button></div></td>
              </tr>)}</tbody>
            </table>
          </div>
        )}
      </OperationsDirectorSection>

      <OperationsDirectorSection title="Quản lý combo" description="Tạo combo cấp chuỗi và quản lý trạng thái mở bán.">
        <form className="sm-filter-row" onSubmit={handleAddCombo} style={{ marginBottom: 16 }}>
          <input className="sm-input" placeholder="Tên combo mới" value={comboName} onChange={(event) => setComboName(event.target.value)} />
          <input className="sm-input" type="number" min="1" placeholder="Giá combo" value={comboPrice} onChange={(event) => setComboPrice(event.target.value)} />
          <button className="sm-btn sm-btn--primary" type="submit">Tạo combo nháp</button>
        </form>
        <div className="sm-list">
          {combos.map((combo: MasterCombo) => (
            <article className="sm-list-item" key={combo.id}>
              <div className="sm-toolbar" style={{ marginBottom: 0 }}>
                <div><p className="sm-list-item__title">{combo.name}</p><p className="sm-list-item__meta">{combo.description} • {combo.itemIds.length} món</p></div>
                <div className="sm-filter-row"><strong>{formatVnd(combo.comboPrice)}</strong><span className={menuStatusBadge(combo.status)}>{menuStatusLabel(combo.status)}</span><button className="sm-btn sm-btn--secondary" type="button" onClick={() => { void updateCombo(combo.id, { status: combo.status === 'active' ? 'inactive' : 'active' }); }}>{combo.status === 'active' ? 'Ngưng' : 'Kích hoạt'}</button></div>
              </div>
            </article>
          ))}
        </div>
      </OperationsDirectorSection>

      <OperationsDirectorSection title="Quản lý danh mục món ăn" description="Thêm, sửa hoặc xóa danh mục món ăn cho toàn hệ thống và POS.">
        <CategoryManagementSection
          categories={categories}
          addCategory={addCategory}
          updateCategory={updateCategory}
          deleteCategory={deleteCategory}
        />
      </OperationsDirectorSection>
    </div>
  );
}

function CategoryManagementSection({
  categories,
  addCategory,
  updateCategory,
  deleteCategory,
}: {
  categories: any[];
  addCategory: (name: string) => Promise<boolean>;
  updateCategory: (id: string, name: string) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
}) {
  const [newCatName, setNewCatName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      window.alert('Vui lòng nhập tên danh mục.');
      return;
    }
    const ok = await addCategory(newCatName.trim());
    if (ok) {
      setNewCatName('');
    }
  };

  const handleEdit = async (cat: any) => {
    const nextName = window.prompt(`Nhập tên mới cho danh mục "${cat.categoryName}":`, cat.categoryName);
    if (nextName === null) return;
    if (!nextName.trim()) {
      window.alert('Tên danh mục không được để trống.');
      return;
    }
    await updateCategory(cat.id, nextName.trim());
  };

  const handleDelete = async (cat: any) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa danh mục "${cat.categoryName}"? Các chi nhánh sẽ không hiển thị danh mục này nữa.`)) {
      await deleteCategory(cat.id);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="sm-filter-row" style={{ marginBottom: 16 }}>
        <input
          className="sm-input"
          placeholder="Tên danh mục mới (ví dụ: Pizza, Mì Ý...)"
          value={newCatName}
          onChange={(e) => setNewCatName(e.target.value)}
          style={{ flex: 1 }}
        />
        <button className="sm-btn sm-btn--primary" type="submit">
          <i className="ti-plus" /> Thêm danh mục
        </button>
      </form>

      {categories.length === 0 ? (
        <OperationsDirectorEmptyState message="Chưa có danh mục nào. Hãy tạo danh mục đầu tiên!" />
      ) : (
        <div className="sm-table-wrap">
          <table className="sm-table">
            <thead>
              <tr>
                <th style={{ width: 140 }}>Mã danh mục</th>
                <th>Tên danh mục</th>
                <th style={{ width: 200, textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td><strong>#{cat.id}</strong></td>
                  <td><strong>{cat.categoryName}</strong></td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="sm-filter-row" style={{ justifyContent: 'flex-end', marginBottom: 0 }}>
                      <button className="sm-btn sm-btn--secondary" type="button" onClick={() => handleEdit(cat)}>
                        Sửa
                      </button>
                      <button className="sm-btn sm-btn--danger" type="button" onClick={() => handleDelete(cat)}>
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
