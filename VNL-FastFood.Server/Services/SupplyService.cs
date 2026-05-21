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
    }
}
