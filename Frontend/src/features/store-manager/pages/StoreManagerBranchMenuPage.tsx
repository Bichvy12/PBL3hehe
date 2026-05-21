import { useMemo, useState } from 'react';
import { StoreManagerPageHeading } from '../components/StoreManagerPrimitives';
import { useStoreManagerStore } from '../store/storeManagerStore';
import type { ApiBranchMenuItem } from '../types';
import { formatVnd } from '../utils';

export function StoreManagerBranchMenuPage() {
  const branchMenuItems = useStoreManagerStore((s) => s.branchMenuItems);
  const toggleMenuEnabled = useStoreManagerStore((s) => s.toggleMenuEnabled);
  const loading = useStoreManagerStore((s) => s.loading);

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const categoryOptions = useMemo(() => {
    const cats = Array.from(new Set(branchMenuItems.map((m) => m.categoryName).filter(Boolean)));
    return [{ value: 'all', label: 'Tất cả danh mục' }, ...cats.map((c) => ({ value: c, label: c }))];
  }, [branchMenuItems]);

  const filteredItems = useMemo(() =>
    branchMenuItems.filter((item) => {
      const matchesKeyword = item.dishName.toLowerCase().includes(keyword.toLowerCase());
      const matchesCategory = category === 'all' || item.categoryName === category;
      return matchesKeyword && matchesCategory;
    }), [branchMenuItems, keyword, category]);

  const handleToggle = async (item: ApiBranchMenuItem) => {
    setTogglingId(item.masterMenuItemId);
    await toggleMenuEnabled(String(item.masterMenuItemId));
    setTogglingId(null);
  };

  return (
    <div className="sm-grid">
      <StoreManagerPageHeading
        eyebrow="Branch menu availability"
        title="Menu chi nhánh"
        description="Menu chính được hiển thị ở chế độ read-only. Quản lý chi nhánh chỉ được bật/tắt món và cập nhật tình trạng còn/hết món theo chi nhánh, không sửa tên món, giá gốc, mô tả hoặc danh mục gốc."
      />

      <section className="sm-card">
        <div className="sm-toolbar">
          <div className="sm-filter-row">
            <input className="sm-input" placeholder="Tìm món..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />
            <select className="sm-select" value={category} onChange={(event) => setCategory(event.target.value)}>
              {categoryOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
          <span className="sm-badge sm-badge--yellow">Dữ liệu gốc chỉ đọc</span>
        </div>

        {loading.menu ? (
          <div style={{ padding: 32, textAlign: 'center' }}>
            <span className="sm-muted">Đang tải thực đơn...</span>
          </div>
        ) : branchMenuItems.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center' }}>
            <span className="sm-muted">Chưa có thực đơn</span>
          </div>
        ) : (
          <div className="sm-table-wrap">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>Món ăn</th>
                  <th>Danh mục</th>
                  <th>Giá gốc</th>
                  <th>Trạng thái bán tại chi nhánh</th>
                  <th>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.masterMenuItemId}>
                    <td>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        {item.image && <img className="sm-image-cell" src={item.image} alt={item.dishName} />}
                        <div>
                          <strong>{item.dishName}</strong>
                        </div>
                      </div>
                    </td>
                    <td>{item.categoryName}</td>
                    <td><strong>{formatVnd(item.price)}</strong></td>
                    <td>
                      {item.isActiveGlobal === false ? (
                        <button
                          className="sm-btn sm-btn--danger"
                          type="button"
                          disabled
                          title="Ngưng bán toàn chuỗi"
                        >
                          Ngưng bán toàn chuỗi
                        </button>
                      ) : (
                        <button
                          className={item.isActiveAtBranch ? 'sm-btn sm-btn--secondary' : 'sm-btn sm-btn--danger'}
                          type="button"
                          disabled={togglingId === item.masterMenuItemId}
                          onClick={() => handleToggle(item)}
                        >
                          {togglingId === item.masterMenuItemId
                            ? 'Đang xử lý...'
                            : item.isActiveAtBranch ? 'Đang bật' : 'Đang tắt'}
                        </button>
                      )}
                    </td>
                    <td>
                      {!item.isActiveGlobal && (
                        <span className="sm-badge sm-badge--red">Ngưng bán toàn chuỗi</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
