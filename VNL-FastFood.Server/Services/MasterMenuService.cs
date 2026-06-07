using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class MasterMenuService
    {
        private readonly ApplicationDbContext _context;

        public MasterMenuService(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>Danh sách thực đơn tổng (lọc theo status và isCombo)</summary>
        public async Task<List<MasterMenuItemDto>> GetAllAsync(string? status, bool? isCombo)
        {
            var query = _context.MasterMenuItems.AsQueryable();

            if (!string.IsNullOrEmpty(status))
                query = query.Where(m => m.Status == status);

            if (isCombo.HasValue)
                query = query.Where(m => m.IsCombo == isCombo.Value);

            return await query
                .OrderByDescending(m => m.UpdatedAt)
                .Select(m => new MasterMenuItemDto
                {
                    MasterMenuItemID = m.MasterMenuItemID,
                    SKU = m.SKU,
                    Name = m.Name,
                    Category = m.Category,
                    Description = m.Description,
                    BasePrice = m.BasePrice,
                    Image = m.Image,
                    Status = m.Status,
                    TaxRate = m.TaxRate,
                    ServiceFeeRate = m.ServiceFeeRate,
                    AvailableBranches = m.AvailableBranches,
                    IsCombo = m.IsCombo,
                    IsSynced = m.IsSynced,
                    LastSyncedAt = m.LastSyncedAt,
                    UpdatedAt = m.UpdatedAt
                })
                .ToListAsync();
        }

        /// <summary>Tạo món mới trong thực đơn tổng</summary>
        public async Task<ServiceResult> CreateAsync(CreateMasterMenuItemRequest req)
        {
            if (await _context.MasterMenuItems.AnyAsync(m => m.SKU.ToLower() == req.SKU.Trim().ToLower()))
            {
                return new ServiceResult { Success = false, Message = $"Mã SKU '{req.SKU}' đã tồn tại trong thực đơn." };
            }

            var item = new MasterMenuItem
            {
                SKU = req.SKU,
                Name = req.Name,
                Category = req.Category,
                Description = req.Description,
                BasePrice = req.BasePrice,
                Image = req.Image,
                Status = req.Status ?? "draft",
                TaxRate = req.TaxRate,
                ServiceFeeRate = req.ServiceFeeRate,
                AvailableBranches = req.AvailableBranches,
                IsCombo = req.IsCombo,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now
            };

            _context.MasterMenuItems.Add(item);
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Tạo món thành công!", Data = item };
        }

        /// <summary>Cập nhật thông tin món</summary>
        public async Task<ServiceResult> UpdateAsync(int id, UpdateMasterMenuItemRequest req)
        {
            var item = await _context.MasterMenuItems.FindAsync(id);
            if (item == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy món ăn." };

            var oldName = item.Name;

            if (req.Name != null) item.Name = req.Name;
            if (req.Category != null) item.Category = req.Category;
            if (req.Description != null) item.Description = req.Description;
            if (req.BasePrice.HasValue) item.BasePrice = req.BasePrice.Value;
            if (req.Image != null) item.Image = req.Image;
            if (req.Status != null) item.Status = req.Status;
            if (req.TaxRate.HasValue) item.TaxRate = req.TaxRate.Value;
            if (req.ServiceFeeRate.HasValue) item.ServiceFeeRate = req.ServiceFeeRate.Value;
            if (req.AvailableBranches.HasValue) item.AvailableBranches = req.AvailableBranches.Value;

            item.UpdatedAt = DateTime.Now;
            item.IsSynced = false;

            if (item.IsCombo)
            {
                var combo = await _context.ChainCombos.FirstOrDefaultAsync(c => c.Name == oldName);
                if (combo != null)
                {
                    if (req.Name != null) combo.Name = req.Name.Trim();
                    if (req.Description != null) combo.Description = req.Description;
                    if (req.BasePrice.HasValue) combo.ComboPrice = req.BasePrice.Value;
                    if (req.Status != null) combo.Status = req.Status;
                    if (req.Image != null) combo.ImagePath = req.Image;
                    combo.UpdatedAt = DateTime.Now;
                }
            }

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Cập nhật thành công!" };
        }

        /// <summary>Cập nhật nhanh giá bán</summary>
        public async Task<ServiceResult> UpdatePriceAsync(int id, UpdateMenuPriceRequest req)
        {
            var item = await _context.MasterMenuItems.FindAsync(id);
            if (item == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy món ăn." };

            var oldName = item.Name;
            item.BasePrice = req.BasePrice;
            item.UpdatedAt = DateTime.Now;
            item.IsSynced = false;

            if (item.IsCombo)
            {
                var combo = await _context.ChainCombos.FirstOrDefaultAsync(c => c.Name == oldName);
                if (combo != null)
                {
                    combo.ComboPrice = req.BasePrice;
                    combo.UpdatedAt = DateTime.Now;
                }
            }

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Cập nhật giá thành công!" };
        }

        /// <summary>Ngưng bán món (inactive)</summary>
        public async Task<ServiceResult> DeactivateAsync(int id)
        {
            var item = await _context.MasterMenuItems.FindAsync(id);
            if (item == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy món ăn." };

            item.Status = "inactive";
            item.UpdatedAt = DateTime.Now;

            if (item.IsCombo)
            {
                var combo = await _context.ChainCombos.FirstOrDefaultAsync(c => c.Name == item.Name);
                if (combo != null)
                {
                    combo.Status = "inactive";
                    combo.UpdatedAt = DateTime.Now;
                }
            }

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Đã ngưng kinh doanh món ăn!" };
        }

        /// <summary>Đồng bộ thực đơn tổng xuống bảng Dishes (thực đơn chi nhánh)</summary>
        public async Task<SyncMenuResponse> SyncToBranchesAsync()
        {
            var activeItems = await _context.MasterMenuItems
                .Where(m => m.Status == "active")
                .ToListAsync();

            int syncedCount = 0;

            foreach (var masterItem in activeItems)
            {
                if (masterItem.IsCombo)
                {
                    var combo = await _context.ChainCombos
                        .Include(c => c.Lines)
                        .FirstOrDefaultAsync(c => c.Name == masterItem.Name);
                    if (combo != null)
                    {
                        var finalItemIds = combo.Lines.OrderBy(l => l.SortOrder).Select(l => l.MasterMenuItemID).ToList();
                        
                        var idGroups = finalItemIds
                            .GroupBy(id => id)
                            .Select(g => new { MasterMenuItemID = g.Key, Count = g.Count() })
                            .ToList();

                        var itemDetails = await _context.MasterMenuItems
                            .Where(m => finalItemIds.Contains(m.MasterMenuItemID))
                            .Select(m => new { m.MasterMenuItemID, m.Name })
                            .ToListAsync();

                        var constituentParts = new List<string>();
                        foreach (var id in finalItemIds.Distinct())
                        {
                            var detail = itemDetails.FirstOrDefault(x => x.MasterMenuItemID == id);
                            if (detail == null) continue;

                            var count = idGroups.FirstOrDefault(g => g.MasterMenuItemID == id)?.Count ?? 1;
                            if (count > 1)
                            {
                                constituentParts.Add($"{count} x {detail.Name}");
                            }
                            else
                            {
                                constituentParts.Add(detail.Name);
                            }
                        }
                        var generatedDesc = "Thành phần: " + string.Join(" + ", constituentParts);
                        combo.Description = generatedDesc;
                        masterItem.Description = generatedDesc;
                    }
                }

                // Tìm hoặc tạo danh mục
                var category = await _context.Categories
                    .FirstOrDefaultAsync(c => c.CategoryName == masterItem.Category);

                if (category == null)
                {
                    category = new Category { CategoryName = masterItem.Category };
                    _context.Categories.Add(category);
                    await _context.SaveChangesAsync();
                }

                // Tìm món đã tồn tại trong Dishes (theo tên)
                var existingDish = await _context.Dishes
                    .FirstOrDefaultAsync(d => d.DishName == masterItem.Name);

                if (existingDish != null)
                {
                    // Cập nhật giá và danh mục
                    existingDish.Price = masterItem.BasePrice;
                    existingDish.CategoryID = category.CategoryID;
                    existingDish.Description = masterItem.Description;
                    existingDish.IsAvailable = true;
                }
                else
                {
                    // Tạo món mới
                    var newDish = new Dish
                    {
                        DishName = masterItem.Name,
                        Price = masterItem.BasePrice,
                        ImagePath = masterItem.Image,
                        Description = masterItem.Description,
                        CategoryID = category.CategoryID,
                        IsAvailable = true
                    };
                    _context.Dishes.Add(newDish);
                }

                masterItem.IsSynced = true;
                masterItem.LastSyncedAt = DateTime.Now;
                syncedCount++;
            }

            var activeBranchCount = await _context.Branches.CountAsync(b => b.Status == "active");
            foreach (var item in activeItems)
            {
                item.AvailableBranches = activeBranchCount;
            }

            await _context.SaveChangesAsync();

            return new SyncMenuResponse
            {
                Success = true,
                Message = $"Đã đồng bộ {syncedCount} món xuống toàn bộ chi nhánh!",
                SyncedCount = syncedCount,
                SyncedAt = DateTime.Now
            };
        }
    }
}
