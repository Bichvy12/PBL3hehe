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
                MasterMenuItemIDs = c.Lines.OrderBy(l => l.SortOrder).Select(l => l.MasterMenuItemID).ToList(),
                UpdatedAt = c.UpdatedAt,
            }).ToList();
        }

        public async Task<ServiceResult> CreateComboAsync(CreateChainComboRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.Name))
                return new ServiceResult { Success = false, Message = "Tên combo không được để trống." };

            var combo = new ChainCombo
            {
                Name = req.Name.Trim(),
                Description = req.Description ?? "",
                ComboPrice = req.ComboPrice,
                Status = string.IsNullOrWhiteSpace(req.Status) ? "draft" : req.Status,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now,
            };

            var order = 0;
            foreach (var mid in req.MasterMenuItemIDs.Distinct())
            {
                if (!await _context.MasterMenuItems.AnyAsync(m => m.MasterMenuItemID == mid))
                    continue;
                combo.Lines.Add(new ChainComboLine
                {
                    MasterMenuItemID = mid,
                    SortOrder = order++,
                });
            }

            _context.ChainCombos.Add(combo);
            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã tạo combo chuỗi.", Data = combo.ChainComboID };
        }

        public async Task<ServiceResult> UpdateComboAsync(int id, UpdateChainComboRequest req)
        {
            var combo = await _context.ChainCombos.Include(c => c.Lines).FirstOrDefaultAsync(c => c.ChainComboID == id);
            if (combo == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy combo." };

            if (req.Name != null) combo.Name = req.Name;
            if (req.Description != null) combo.Description = req.Description;
            if (req.ComboPrice.HasValue) combo.ComboPrice = req.ComboPrice.Value;
            if (req.Status != null) combo.Status = req.Status;

            if (req.MasterMenuItemIDs != null)
            {
                var oldLines = await _context.ChainComboLines.Where(l => l.ChainComboID == id).ToListAsync();
                _context.ChainComboLines.RemoveRange(oldLines);

                var order = 0;
                foreach (var mid in req.MasterMenuItemIDs.Distinct())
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

            combo.UpdatedAt = DateTime.Now;
            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã cập nhật combo." };
        }

        public async Task<ServiceResult> DeleteComboAsync(int id)
        {
            var combo = await _context.ChainCombos.FindAsync(id);
            if (combo == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy combo." };
            _context.ChainCombos.Remove(combo);
            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã xóa combo." };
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
