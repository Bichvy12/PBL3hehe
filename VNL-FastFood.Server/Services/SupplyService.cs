using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class SupplyService
    {
        private readonly ApplicationDbContext _context;

        public SupplyService(ApplicationDbContext context)
        {
            _context = context;
        }

        // =============== INGREDIENTS ===============

        /// <summary>Danh sách nguyên liệu</summary>
        public async Task<List<IngredientDto>> GetIngredientsAsync()
        {
            return await _context.Ingredients
                .AsNoTracking()
                .Include(i => i.SupplierNav)
                .Select(i => new IngredientDto
                {
                    IngredientID = i.IngredientID,
                    Name = i.Name,
                    Unit = i.Unit,
                    Supplier = i.SupplierNav != null ? i.SupplierNav.Name : i.Supplier,
                    SupplierID = i.SupplierID,
                    Status = i.Status,
                    UnitCost = i.UnitCost,
                    MinStockLevel = i.MinStockLevel,
                    CreatedAt = i.CreatedAt
                })
                .ToListAsync();
        }

        /// <summary>Thêm nguyên liệu</summary>
        public async Task<ServiceResult> CreateIngredientAsync(CreateIngredientRequest req)
        {
            string? supplierName = req.Supplier;
            if (req.SupplierID.HasValue)
            {
                var sup = await _context.Suppliers.FindAsync(req.SupplierID.Value);
                if (sup != null)
                    supplierName = sup.Name;
            }

            var ingredient = new Ingredient
            {
                Name = req.Name,
                Unit = req.Unit,
                Supplier = supplierName,
                SupplierID = req.SupplierID,
                UnitCost = req.UnitCost,
                MinStockLevel = req.MinStockLevel,
                Status = "active",
                CreatedAt = DateTime.Now
            };

            _context.Ingredients.Add(ingredient);
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Thêm nguyên liệu thành công!", Data = ingredient };
        }

        /// <summary>Cập nhật nguyên liệu</summary>
        public async Task<ServiceResult> UpdateIngredientAsync(int id, UpdateIngredientRequest req)
        {
            var ingredient = await _context.Ingredients.FindAsync(id);
            if (ingredient == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy nguyên liệu." };

            if (req.Name != null) ingredient.Name = req.Name;
            if (req.Unit != null) ingredient.Unit = req.Unit;
            if (req.Supplier != null) ingredient.Supplier = req.Supplier;
            if (req.SupplierID.HasValue)
            {
                ingredient.SupplierID = req.SupplierID;
                var sup = await _context.Suppliers.FindAsync(req.SupplierID.Value);
                if (sup != null)
                    ingredient.Supplier = sup.Name;
            }
            if (req.Status != null) ingredient.Status = req.Status;
            if (req.UnitCost.HasValue) ingredient.UnitCost = req.UnitCost.Value;
            if (req.MinStockLevel.HasValue) ingredient.MinStockLevel = req.MinStockLevel.Value;

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Cập nhật nguyên liệu thành công!" };
        }

        /// <summary>Bật/tắt nguyên liệu</summary>
        public async Task<ServiceResult> ToggleIngredientStatusAsync(int id)
        {
            var ingredient = await _context.Ingredients.FindAsync(id);
            if (ingredient == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy nguyên liệu." };

            ingredient.Status = ingredient.Status == "active" ? "inactive" : "active";
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = $"Trạng thái: {ingredient.Status}" };
        }

        // =============== IMPORT REQUESTS ===============

        /// <summary>Danh sách yêu cầu nhập hàng</summary>
        public async Task<List<ImportRequestDto>> GetImportRequestsAsync(string? status)
        {
            var query = _context.ImportRequests.AsQueryable();

            if (!string.IsNullOrEmpty(status))
                query = query.Where(r => r.Status == status);

            var requests = await query.OrderByDescending(r => r.RequestedAt).ToListAsync();

            var result = new List<ImportRequestDto>();
            foreach (var r in requests)
            {
                var branch = await _context.Branches.FindAsync(r.BranchID);
                var ingredient = await _context.Ingredients.FindAsync(r.IngredientID);

                result.Add(new ImportRequestDto
                {
                    ImportRequestID = r.ImportRequestID,
                    BranchID = r.BranchID,
                    BranchName = branch?.Name ?? r.BranchID,
                    IngredientID = r.IngredientID,
                    IngredientName = ingredient?.Name ?? "N/A",
                    Unit = ingredient?.Unit ?? "",
                    Quantity = r.Quantity,
                    Reason = r.Reason,
                    Priority = r.Priority,
                    Status = r.Status,
                    ApprovedBy = r.ApprovedBy,
                    RequestedAt = r.RequestedAt,
                    ProcessedAt = r.ProcessedAt
                });
            }

            return result;
        }

        /// <summary>Tạo yêu cầu nhập hàng</summary>
        public async Task<ServiceResult> CreateImportRequestAsync(CreateImportRequestRequest req)
        {
            var request = new ImportRequest
            {
                BranchID = req.BranchID,
                IngredientID = req.IngredientID,
                Quantity = req.Quantity,
                Reason = req.Reason,
                Priority = req.Priority,
                Status = "pending",
                RequestedAt = DateTime.Now
            };

            _context.ImportRequests.Add(request);
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Tạo yêu cầu nhập hàng thành công!", Data = request };
        }

        /// <summary>Phê duyệt yêu cầu nhập hàng</summary>
        public async Task<ServiceResult> ApproveImportRequestAsync(int id, ProcessImportRequestRequest req)
        {
            var request = await _context.ImportRequests.FindAsync(id);
            if (request == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy yêu cầu." };

            request.Status = "approved";
            request.ApprovedBy = req.ApprovedBy;
            request.ProcessedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Đã phê duyệt yêu cầu nhập hàng!" };
        }

        /// <summary>Từ chối yêu cầu nhập hàng</summary>
        public async Task<ServiceResult> RejectImportRequestAsync(int id, ProcessImportRequestRequest req)
        {
            var request = await _context.ImportRequests.FindAsync(id);
            if (request == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy yêu cầu." };

            request.Status = "rejected";
            request.ApprovedBy = req.ApprovedBy;
            request.ProcessedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Đã từ chối yêu cầu nhập hàng!" };
        }

        // =============== TRANSFER REQUESTS ===============

        /// <summary>Danh sách lịch điều phối</summary>
        public async Task<List<TransferRequestDto>> GetTransferRequestsAsync()
        {
            var transfers = await _context.TransferRequests
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();

            var result = new List<TransferRequestDto>();
            foreach (var t in transfers)
            {
                var fromBranch = await _context.Branches.FindAsync(t.FromBranchID);
                var toBranch = await _context.Branches.FindAsync(t.ToBranchID);
                var ingredient = await _context.Ingredients.FindAsync(t.IngredientID);

                result.Add(new TransferRequestDto
                {
                    TransferRequestID = t.TransferRequestID,
                    FromBranchID = t.FromBranchID,
                    FromBranchName = fromBranch?.Name ?? t.FromBranchID,
                    ToBranchID = t.ToBranchID,
                    ToBranchName = toBranch?.Name ?? t.ToBranchID,
                    IngredientID = t.IngredientID,
                    IngredientName = ingredient?.Name ?? "N/A",
                    Unit = ingredient?.Unit ?? "",
                    Quantity = t.Quantity,
                    ScheduledDate = t.ScheduledDate,
                    Status = t.Status,
                    CreatedAt = t.CreatedAt
                });
            }

            return result;
        }

        /// <summary>Tạo lịch điều phối nguyên liệu</summary>
        public async Task<ServiceResult> CreateTransferRequestAsync(CreateTransferRequestRequest req)
        {
            var transfer = new TransferRequest
            {
                FromBranchID = req.FromBranchID,
                ToBranchID = req.ToBranchID,
                IngredientID = req.IngredientID,
                Quantity = req.Quantity,
                ScheduledDate = req.ScheduledDate,
                Status = "scheduled",
                CreatedAt = DateTime.Now
            };

            _context.TransferRequests.Add(transfer);
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Tạo lịch điều phối thành công!", Data = transfer };
        }

        // =============== CONFIRM RECEIPT ===============

        /// <summary>Xác nhận đã nhận hàng – cập nhật tồn kho chi nhánh</summary>
        public async Task<ServiceResult> ConfirmReceiptAsync(int importRequestId)
        {
            var request = await _context.ImportRequests.FindAsync(importRequestId);
            if (request == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy yêu cầu nhập hàng." };

            if (request.Status != "approved")
                return new ServiceResult { Success = false, Message = "Yêu cầu chưa được phê duyệt hoặc đã hoàn tất." };

            // Cập nhật trạng thái
            request.Status = "completed";
            request.ProcessedAt = DateTime.Now;

            // Cộng tồn kho chi nhánh
            var inv = await _context.BranchInventories
                .FirstOrDefaultAsync(bi => bi.BranchID == request.BranchID && bi.IngredientID == request.IngredientID);

            if (inv != null)
            {
                inv.Quantity += request.Quantity;
                inv.UpdatedAt = DateTime.Now;
            }
            else
            {
                _context.BranchInventories.Add(new BranchInventory
                {
                    BranchID = request.BranchID,
                    IngredientID = request.IngredientID,
                    Quantity = request.Quantity,
                    UpdatedAt = DateTime.Now
                });
            }

            await _context.SaveChangesAsync();
            return new ServiceResult { Success = true, Message = "Đã xác nhận nhận hàng và cập nhật tồn kho!" };
        }

        // =============== BRANCH INVENTORY MATRIX ===============

        /// <summary>Ma trận tồn kho liên chi nhánh: mỗi nguyên liệu × mỗi chi nhánh</summary>
        public async Task<object> GetBranchInventoryMatrixAsync()
        {
            // Lấy tất cả chi nhánh
            var branches = await _context.Branches
                .AsNoTracking()
                .OrderBy(b => b.BranchID)
                .Select(b => new { b.BranchID, b.Name })
                .ToListAsync();

            // Lấy tất cả nguyên liệu đang active
            var ingredients = await _context.Ingredients
                .AsNoTracking()
                .Where(i => i.Status == "active")
                .OrderBy(i => i.Name)
                .Select(i => new { i.IngredientID, i.Name, i.Unit, i.MinStockLevel })
                .ToListAsync();

            // Lấy tất cả tồn kho
            var inventories = await _context.BranchInventories
                .AsNoTracking()
                .ToListAsync();

            // Xây dựng ma trận
            var matrix = ingredients.Select(ing => new
            {
                ingredientID = ing.IngredientID,
                ingredientName = ing.Name,
                unit = ing.Unit,
                minStockLevel = ing.MinStockLevel,
                branches = branches.Select(br =>
                {
                    var inv = inventories.FirstOrDefault(
                        i => i.IngredientID == ing.IngredientID && i.BranchID == br.BranchID);
                    return new
                    {
                        branchID = br.BranchID,
                        branchName = br.Name,
                        quantity = inv?.Quantity ?? 0m,
                        status = inv == null ? "none"
                            : inv.Quantity <= 0 ? "out"
                            : inv.Quantity < ing.MinStockLevel ? "low"
                            : "ok"
                    };
                }).ToList()
            }).ToList();

            return new { branches, matrix };
        }

        // =============== DISPATCH TRANSFER (Chi nhánh nguồn xác nhận xuất kho) ===============

        /// <summary>Quản lý chi nhánh nguồn xác nhận đã xuất hàng đi</summary>
        public async Task<ServiceResult> DispatchTransferRequestAsync(int id, string managerBranchId)
        {
            var transfer = await _context.TransferRequests.FindAsync(id);
            if (transfer == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy lịch điều phối." };

            if (transfer.Status != "scheduled")
                return new ServiceResult { Success = false, Message = $"Lịch điều phối đang ở trạng thái '{transfer.Status}', không thể xuất kho." };

            if (transfer.FromBranchID != managerBranchId)
                return new ServiceResult { Success = false, Message = "Bạn không thuộc chi nhánh nguồn của lịch điều phối này." };

            // Trừ tồn kho chi nhánh nguồn
            var inv = await _context.BranchInventories
                .FirstOrDefaultAsync(bi => bi.BranchID == transfer.FromBranchID && bi.IngredientID == transfer.IngredientID);

            if (inv != null)
            {
                inv.Quantity -= transfer.Quantity;
                inv.UpdatedAt = DateTime.Now;
            }
            else
            {
                // Tạo mới với số âm (trường hợp chưa có tồn kho)
                _context.BranchInventories.Add(new BranchInventory
                {
                    BranchID = transfer.FromBranchID,
                    IngredientID = transfer.IngredientID,
                    Quantity = -transfer.Quantity,
                    UpdatedAt = DateTime.Now
                });
            }

            // Cập nhật trạng thái
            transfer.Status = "in_transit";
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Đã xác nhận xuất kho! Hàng đang trên đường vận chuyển." };
        }

        // =============== RECEIVE TRANSFER (Chi nhánh nhận xác nhận nhận hàng) ===============

        /// <summary>Quản lý chi nhánh nhận xác nhận đã nhận hàng thực tế</summary>
        public async Task<ServiceResult> ReceiveTransferRequestAsync(int id, string managerBranchId)
        {
            var transfer = await _context.TransferRequests.FindAsync(id);
            if (transfer == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy lịch điều phối." };

            if (transfer.Status != "in_transit")
                return new ServiceResult { Success = false, Message = $"Lịch điều phối đang ở trạng thái '{transfer.Status}', không thể nhận hàng." };

            if (transfer.ToBranchID != managerBranchId)
                return new ServiceResult { Success = false, Message = "Bạn không thuộc chi nhánh nhận của lịch điều phối này." };

            // Cộng tồn kho chi nhánh nhận
            var inv = await _context.BranchInventories
                .FirstOrDefaultAsync(bi => bi.BranchID == transfer.ToBranchID && bi.IngredientID == transfer.IngredientID);

            if (inv != null)
            {
                inv.Quantity += transfer.Quantity;
                inv.UpdatedAt = DateTime.Now;
            }
            else
            {
                _context.BranchInventories.Add(new BranchInventory
                {
                    BranchID = transfer.ToBranchID,
                    IngredientID = transfer.IngredientID,
                    Quantity = transfer.Quantity,
                    UpdatedAt = DateTime.Now
                });
            }

            // Cập nhật trạng thái
            transfer.Status = "completed";
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Đã xác nhận nhận hàng và cập nhật tồn kho chi nhánh!" };
        }
    }
}
