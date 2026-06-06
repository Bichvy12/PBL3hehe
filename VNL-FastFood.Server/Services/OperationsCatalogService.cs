using System.Text.Json;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class OperationsCatalogService
    {
        private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

        private readonly ApplicationDbContext _context;

        public OperationsCatalogService(ApplicationDbContext context)
        {
            _context = context;
        }

        private static List<string> ParsePermissions(string json)
        {
            try
            {
                return JsonSerializer.Deserialize<List<string>>(json, JsonOpts) ?? new List<string>();
            }
            catch
            {
                return new List<string>();
            }
        }

        private static string SerializePermissions(List<string> list)
            => JsonSerializer.Serialize(list ?? new List<string>(), JsonOpts);

        public async Task<List<SupplierDto>> GetSuppliersAsync()
        {
            return await _context.Suppliers
                .AsNoTracking()
                .OrderBy(s => s.Name)
                .Select(s => new SupplierDto
                {
                    SupplierID = s.SupplierID,
                    Code = s.Code,
                    Name = s.Name,
                    Phone = s.Phone,
                    Email = s.Email,
                    Address = s.Address,
                    Rating = s.Rating,
                    Status = s.Status,
                    LeadTimeDays = s.LeadTimeDays,
                    CreatedAt = s.CreatedAt,
                })
                .ToListAsync();
        }

        public async Task<ServiceResult> CreateSupplierAsync(CreateSupplierRequest req)
        {
            var entity = new Supplier
            {
                Code = req.Code,
                Name = req.Name,
                Phone = req.Phone,
                Email = req.Email,
                Address = req.Address,
                Rating = req.Rating,
                Status = req.Status,
                LeadTimeDays = req.LeadTimeDays,
                CreatedAt = DateTime.Now,
            };
            _context.Suppliers.Add(entity);
            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã tạo nhà cung cấp.", Data = entity.SupplierID };
        }

        public async Task<ServiceResult> UpdateSupplierAsync(int id, UpdateSupplierRequest req)
        {
            var entity = await _context.Suppliers.FindAsync(id);
            if (entity == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy nhà cung cấp." };

            if (req.Code != null) entity.Code = req.Code;
            if (req.Name != null) entity.Name = req.Name;
            if (req.Phone != null) entity.Phone = req.Phone;
            if (req.Email != null) entity.Email = req.Email;
            if (req.Address != null) entity.Address = req.Address;
            if (req.Rating.HasValue) entity.Rating = req.Rating.Value;
            if (req.Status != null) entity.Status = req.Status;
            if (req.LeadTimeDays.HasValue) entity.LeadTimeDays = req.LeadTimeDays.Value;

            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã cập nhật nhà cung cấp." };
        }

        public async Task<List<BomLineDto>> GetBomLinesAsync()
        {
            return await _context.BomLines
                .AsNoTracking()
                .OrderBy(b => b.ProductName).ThenBy(b => b.IngredientName)
                .Select(b => new BomLineDto
                {
                    BomLineID = b.BomLineID,
                    MasterMenuItemID = b.MasterMenuItemID,
                    IngredientID = b.IngredientID,
                    ProductName = b.ProductName,
                    IngredientName = b.IngredientName,
                    Quantity = b.Quantity,
                    Unit = b.Unit,
                    WastageRate = b.WastageRate,
                    UpdatedAt = b.UpdatedAt,
                })
                .ToListAsync();
        }

        public async Task<ServiceResult> CreateBomLineAsync(CreateBomLineRequest req)
        {
            var exists = await _context.BomLines.AnyAsync(b =>
                b.MasterMenuItemID == req.MasterMenuItemID && b.IngredientID == req.IngredientID);
            if (exists)
                return new ServiceResult { Success = false, Message = "Đã có định mức BOM cho cặp món–nguyên liệu này." };

            var product = await _context.MasterMenuItems.FindAsync(req.MasterMenuItemID);
            var ing = await _context.Ingredients.FindAsync(req.IngredientID);
            if (product == null || ing == null)
                return new ServiceResult { Success = false, Message = "Món master hoặc nguyên liệu không tồn tại." };

            var line = new BomLine
            {
                MasterMenuItemID = req.MasterMenuItemID,
                IngredientID = req.IngredientID,
                ProductName = product.Name,
                IngredientName = ing.Name,
                Quantity = req.Quantity,
                Unit = string.IsNullOrWhiteSpace(req.Unit) ? ing.Unit : req.Unit,
                WastageRate = req.WastageRate,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now,
            };
            _context.BomLines.Add(line);
            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã thêm dòng BOM.", Data = line.BomLineID };
        }

        public async Task<ServiceResult> UpdateBomLineAsync(int id, UpdateBomLineRequest req)
        {
            var line = await _context.BomLines.FindAsync(id);
            if (line == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy BOM." };

            if (req.Quantity.HasValue) line.Quantity = req.Quantity.Value;
            if (req.Unit != null) line.Unit = req.Unit;
            if (req.WastageRate.HasValue) line.WastageRate = req.WastageRate.Value;
            line.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã cập nhật BOM." };
        }

        public async Task<ServiceResult> DeleteBomLineAsync(int id)
        {
            var line = await _context.BomLines.FindAsync(id);
            if (line == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy BOM." };
            _context.BomLines.Remove(line);
            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã xóa dòng BOM." };
        }

        public async Task<List<ChainComboDto>> GetCombosAsync()
        {
            var combos = await _context.ChainCombos
                .AsNoTracking()
                .Include(c => c.Lines)
                .OrderByDescending(c => c.UpdatedAt)
                .ToListAsync();

            return combos.Select(c => new ChainComboDto
            {
                ChainComboID = c.ChainComboID,
                Name = c.Name,
                Description = c.Description,
                ComboPrice = c.ComboPrice,
                Status = c.Status,
                ImagePath = c.ImagePath,
                MasterMenuItemIDs = c.Lines.OrderBy(l => l.SortOrder).Select(l => l.MasterMenuItemID).ToList(),
                UpdatedAt = c.UpdatedAt,
            }).ToList();
        }

        public async Task<ServiceResult> CreateComboAsync(CreateChainComboRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.Name))
                return new ServiceResult { Success = false, Message = "Tên combo không được để trống." };

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var combo = new ChainCombo
                {
                    Name = req.Name.Trim(),
                    Description = req.Description ?? "",
                    ComboPrice = req.ComboPrice,
                    Status = string.IsNullOrWhiteSpace(req.Status) ? "draft" : req.Status,
                    ImagePath = req.ImagePath ?? "",
                    CreatedAt = DateTime.Now,
                    UpdatedAt = DateTime.Now,
                };

                var order = 0;
                var itemIds = req.MasterMenuItemIDs ?? new List<int>();
                foreach (var mid in itemIds)
                {
                    if (!await _context.MasterMenuItems.AnyAsync(m => m.MasterMenuItemID == mid))
                        continue;
                    combo.Lines.Add(new ChainComboLine
                    {
                        MasterMenuItemID = mid,
                        SortOrder = order++,
                    });
                }

                // Tự động xây dựng mô tả thành phần combo (hỗ trợ số lượng)
                var idGroups = itemIds
                    .GroupBy(id => id)
                    .Select(g => new { MasterMenuItemID = g.Key, Count = g.Count() })
                    .ToList();

                var itemDetails = await _context.MasterMenuItems
                    .Where(m => itemIds.Contains(m.MasterMenuItemID))
                    .Select(m => new { m.MasterMenuItemID, m.Name })
                    .ToListAsync();

                var constituentParts = new List<string>();
                foreach (var id in itemIds.Distinct())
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

                _context.ChainCombos.Add(combo);
                await _context.SaveChangesAsync();

                // Tạo bản ghi MasterMenuItem tương ứng
                var sku = $"CB-{combo.ChainComboID:0000}";
                var masterItem = new MasterMenuItem
                {
                    SKU = sku,
                    Name = combo.Name,
                    Category = "combo",
                    Description = combo.Description,
                    BasePrice = combo.ComboPrice,
                    Image = combo.ImagePath,
                    Status = combo.Status,
                    IsCombo = true,
                    IsSynced = false,
                    CreatedAt = DateTime.Now,
                    UpdatedAt = DateTime.Now
                };
                _context.MasterMenuItems.Add(masterItem);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
                return new ServiceResult { Success = true, Message = "Đã tạo combo chuỗi và cập nhật thực đơn tổng.", Data = combo.ChainComboID };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return new ServiceResult { Success = false, Message = $"Lỗi khi tạo combo: {ex.Message}" };
            }
        }

        public async Task<ServiceResult> UpdateComboAsync(int id, UpdateChainComboRequest req)
        {
            var combo = await _context.ChainCombos.Include(c => c.Lines).FirstOrDefaultAsync(c => c.ChainComboID == id);
            if (combo == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy combo." };

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var oldName = combo.Name;

                if (req.Name != null) combo.Name = req.Name.Trim();
                if (req.Description != null) combo.Description = req.Description;
                if (req.ComboPrice.HasValue) combo.ComboPrice = req.ComboPrice.Value;
                if (req.Status != null) combo.Status = req.Status;
                if (req.ImagePath != null) combo.ImagePath = req.ImagePath;

                if (req.MasterMenuItemIDs != null)
                {
                    var oldLines = await _context.ChainComboLines.Where(l => l.ChainComboID == id).ToListAsync();
                    _context.ChainComboLines.RemoveRange(oldLines);

                    var order = 0;
                    foreach (var mid in req.MasterMenuItemIDs)
                    {
                        if (!await _context.MasterMenuItems.AnyAsync(m => m.MasterMenuItemID == mid))
                            continue;
                        _context.ChainComboLines.Add(new ChainComboLine
                        {
                            ChainComboID = combo.ChainComboID,
                            MasterMenuItemID = mid,
                            SortOrder = order++,
                        });
                    }
                }

                await _context.SaveChangesAsync();

                // Tự động xây dựng mô tả thành phần combo mới từ các dòng thực tế (hỗ trợ số lượng)
                var finalLines = await _context.ChainComboLines
                    .Where(l => l.ChainComboID == combo.ChainComboID)
                    .OrderBy(l => l.SortOrder)
                    .ToListAsync();
                var finalItemIds = finalLines.Select(l => l.MasterMenuItemID).ToList();

                var idGroups = finalItemIds
                    .GroupBy(id => id)
                    .Select(g => new { MasterMenuItemID = g.Key, Count = g.Count() })
                    .ToList();

                var itemDetails = await _context.MasterMenuItems
                    .Where(m => finalItemIds.Contains(m.MasterMenuItemID))
                    .Select(m => new { m.MasterMenuItemID, m.Name })
                    .ToListAsync();

                var constituentParts = new List<string>();
                foreach (var itemId in finalItemIds.Distinct())
                {
                    var detail = itemDetails.FirstOrDefault(x => x.MasterMenuItemID == itemId);
                    if (detail == null) continue;

                    var count = idGroups.FirstOrDefault(g => g.MasterMenuItemID == itemId)?.Count ?? 1;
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

                combo.UpdatedAt = DateTime.Now;

                // Đồng bộ cập nhật sang MasterMenuItem
                var masterItem = await _context.MasterMenuItems.FirstOrDefaultAsync(m => m.Name == oldName && m.IsCombo);
                if (masterItem != null)
                {
                    if (req.Name != null) masterItem.Name = req.Name.Trim();
                    masterItem.Description = combo.Description;
                    if (req.ComboPrice.HasValue) masterItem.BasePrice = req.ComboPrice.Value;
                    if (req.Status != null) masterItem.Status = req.Status;
                    if (req.ImagePath != null) masterItem.Image = req.ImagePath;

                    masterItem.IsSynced = false;
                    masterItem.UpdatedAt = DateTime.Now;
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return new ServiceResult { Success = true, Message = "Đã cập nhật combo chuỗi và thực đơn tổng." };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return new ServiceResult { Success = false, Message = $"Lỗi khi cập nhật combo: {ex.Message}" };
            }
        }

        public async Task<ServiceResult> DeleteComboAsync(int id)
        {
            var combo = await _context.ChainCombos.FindAsync(id);
            if (combo == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy combo." };

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var name = combo.Name;

                // Xóa các dòng thành phần combo
                var lines = await _context.ChainComboLines.Where(l => l.ChainComboID == id).ToListAsync();
                _context.ChainComboLines.RemoveRange(lines);

                // Xóa combo
                _context.ChainCombos.Remove(combo);

                // Tìm và xóa MasterMenuItem tương ứng
                var masterItem = await _context.MasterMenuItems.FirstOrDefaultAsync(m => m.Name == name && m.IsCombo);
                if (masterItem != null)
                {
                    _context.MasterMenuItems.Remove(masterItem);
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return new ServiceResult { Success = true, Message = "Đã xóa combo và thực đơn tổng." };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return new ServiceResult { Success = false, Message = $"Lỗi khi xóa combo: {ex.Message}" };
            }
        }

        public async Task<List<RolePolicyDto>> GetRolePoliciesAsync()
        {
            var rows = await _context.OpsRolePolicies.AsNoTracking().OrderBy(r => r.RolePolicyID).ToListAsync();
            return rows.Select(r => new RolePolicyDto
            {
                RolePolicyID = r.RolePolicyID,
                PolicyKey = r.PolicyKey,
                RoleName = r.RoleName,
                Description = r.Description,
                Permissions = ParsePermissions(r.PermissionsJson),
                Status = r.Status,
            }).ToList();
        }

        public async Task<ServiceResult> UpdateRolePolicyAsync(int id, UpdateRolePolicyRequest req)
        {
            var row = await _context.OpsRolePolicies.FindAsync(id);
            if (row == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy chính sách vai trò." };

            if (req.Description != null) row.Description = req.Description;
            if (req.Status != null) row.Status = req.Status;
            if (req.Permissions != null)
                row.PermissionsJson = SerializePermissions(req.Permissions);

            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã cập nhật phân quyền." };
        }

        public async Task<List<PricingPolicyDto>> GetPricingPoliciesAsync()
        {
            return await _context.OpsPricingPolicies
                .AsNoTracking()
                .OrderBy(p => p.PricingPolicyID)
                .Select(p => new PricingPolicyDto
                {
                    PricingPolicyID = p.PricingPolicyID,
                    Name = p.Name,
                    TaxRate = p.TaxRate,
                    ServiceFeeRate = p.ServiceFeeRate,
                    EffectiveFrom = p.EffectiveFrom,
                    Status = p.Status,
                })
                .ToListAsync();
        }

        public async Task<ServiceResult> UpdatePricingPolicyAsync(int id, UpdatePricingPolicyRequest req)
        {
            var row = await _context.OpsPricingPolicies.FindAsync(id);
            if (row == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy chính sách giá." };

            if (req.TaxRate.HasValue) row.TaxRate = req.TaxRate.Value;
            if (req.ServiceFeeRate.HasValue) row.ServiceFeeRate = req.ServiceFeeRate.Value;
            if (req.EffectiveFrom.HasValue) row.EffectiveFrom = req.EffectiveFrom.Value;
            if (req.Status != null) row.Status = req.Status;

            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã cập nhật chính sách giá." };
        }

        public async Task<List<ProcessPolicyDto>> GetProcessPoliciesAsync()
        {
            return await _context.OpsProcessPolicies
                .AsNoTracking()
                .OrderBy(p => p.Code)
                .Select(p => new ProcessPolicyDto
                {
                    ProcessPolicyID = p.ProcessPolicyID,
                    Code = p.Code,
                    Name = p.Name,
                    Description = p.Description,
                    Version = p.Version,
                    Status = p.Status,
                    UpdatedAt = p.UpdatedAt,
                })
                .ToListAsync();
        }

        public async Task<ServiceResult> UpdateProcessPolicyAsync(int id, UpdateProcessPolicyRequest req)
        {
            var row = await _context.OpsProcessPolicies.FindAsync(id);
            if (row == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy quy trình." };

            if (req.Name != null) row.Name = req.Name;
            if (req.Description != null) row.Description = req.Description;
            if (req.Version != null) row.Version = req.Version;
            if (req.Status != null) row.Status = req.Status;
            row.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã cập nhật quy trình." };
        }
    }
}
