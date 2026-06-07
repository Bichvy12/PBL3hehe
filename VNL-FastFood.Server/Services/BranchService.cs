using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class BranchService
    {
        private readonly ApplicationDbContext _context;

        public BranchService(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>Lấy danh sách tất cả chi nhánh kèm chỉ số hiệu suất</summary>
        public async Task<List<BranchDto>> GetAllAsync()
        {
            var today = DateTime.Today;
            var branches = await _context.Branches.ToListAsync();

            var result = new List<BranchDto>();
            foreach (var b in branches)
            {
                var todayStart = today;
                var todayEnd = today.AddDays(1);
                var todayOrders = await _context.Orders
                    .Where(o => o.Status == "completed" && o.PaidAt >= todayStart && o.PaidAt < todayEnd && o.StoreID == b.BranchID)
                    .ToListAsync();

                var staffCount = await _context.Users
                    .CountAsync(u => u.StoreID == b.BranchID);

                result.Add(new BranchDto
                {
                    BranchID = b.BranchID,
                    Code = b.Code,
                    Name = b.Name,
                    Address = b.Address,
                    City = b.City,
                    Phone = b.Phone,
                    Status = b.Status,
                    OpeningDate = b.OpeningDate,
                    ManagerPhone = b.ManagerPhone,
                    ManagerName = b.ManagerName,
                    RevenueToday = todayOrders.Sum(o => o.Total),
                    OrderToday = todayOrders.Count,
                    StaffCount = staffCount,
                });
            }

            return result;
        }

        /// <summary>Chi tiết một chi nhánh</summary>
        public async Task<BranchDto?> GetByIdAsync(string id)
        {
            var b = await _context.Branches.FindAsync(id);
            if (b == null) return null;

            return new BranchDto
            {
                BranchID = b.BranchID,
                Code = b.Code,
                Name = b.Name,
                Address = b.Address,
                City = b.City,
                Phone = b.Phone,
                Status = b.Status,
                OpeningDate = b.OpeningDate,
                ManagerPhone = b.ManagerPhone,
                ManagerName = b.ManagerName
            };
        }

        /// <summary>Tạo chi nhánh mới</summary>
        public async Task<ServiceResult> CreateAsync(CreateBranchRequest req)
        {
            if (await _context.Branches.AnyAsync(b => b.BranchID == req.BranchID))
                return new ServiceResult { Success = false, Message = "Mã chi nhánh đã tồn tại!" };

            if (string.IsNullOrEmpty(req.Phone) || req.Phone.Length != 10 || !req.Phone.All(char.IsDigit))
                return new ServiceResult { Success = false, Message = "Số điện thoại phải chứa đúng 10 chữ số." };

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var branch = new Branch
                {
                    BranchID = req.BranchID,
                    Code = req.Code,
                    Name = req.Name,
                    Address = req.Address,
                    City = req.City,
                    Phone = req.Phone,
                    Status = req.Status,
                    OpeningDate = req.OpeningDate,
                    ManagerPhone = req.ManagerPhone
                };

                // Tìm tên quản lý nếu có
                if (!string.IsNullOrEmpty(req.ManagerPhone))
                {
                    var manager = await _context.Users.FirstOrDefaultAsync(u => u.PhoneNumber == req.ManagerPhone);
                    branch.ManagerName = manager?.FullName;
                }

                _context.Branches.Add(branch);

                // Đồng bộ vào bảng Stores
                if (!await _context.Stores.AnyAsync(s => s.StoreID == req.BranchID))
                {
                    _context.Stores.Add(new Store
                    {
                        StoreID = req.BranchID,
                        StoreName = req.Name,
                        Address = req.Address
                    });
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return new ServiceResult { Success = true, Message = "Tạo chi nhánh thành công!", Data = branch };
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return new ServiceResult { Success = false, Message = "Lỗi: " + ex.Message };
            }
        }

        /// <summary>Cập nhật chi nhánh</summary>
        public async Task<ServiceResult> UpdateAsync(string id, UpdateBranchRequest req)
        {
            var branch = await _context.Branches.FindAsync(id);
            if (branch == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy chi nhánh." };

            if (req.Phone != null && (req.Phone.Length != 10 || !req.Phone.All(char.IsDigit)))
                return new ServiceResult { Success = false, Message = "Số điện thoại phải chứa đúng 10 chữ số." };

            if (req.Code != null) branch.Code = req.Code;
            if (req.Name != null) branch.Name = req.Name;
            if (req.Address != null) branch.Address = req.Address;
            if (req.City != null) branch.City = req.City;
            if (req.Phone != null) branch.Phone = req.Phone;
            if (req.Status != null) branch.Status = req.Status;
            if (req.ManagerPhone != null)
            {
                branch.ManagerPhone = req.ManagerPhone;
                var manager = await _context.Users.FirstOrDefaultAsync(u => u.PhoneNumber == req.ManagerPhone);
                branch.ManagerName = manager?.FullName;
            }

            // Đồng bộ bảng Stores
            var store = await _context.Stores.FindAsync(id);
            if (store != null)
            {
                if (req.Name != null) store.StoreName = req.Name;
                if (req.Address != null) store.Address = req.Address;
            }

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Cập nhật chi nhánh thành công!" };
        }

        /// <summary>Bật/tắt trạng thái chi nhánh</summary>
        public async Task<ServiceResult> ToggleStatusAsync(string id)
        {
            var branch = await _context.Branches.FindAsync(id);
            if (branch == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy chi nhánh." };

            branch.Status = branch.Status == "active" ? "paused" : "active";
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = $"Trạng thái chi nhánh: {branch.Status}" };
        }

        /// <summary>Gán quản lý cho chi nhánh</summary>
        public async Task<ServiceResult> AssignManagerAsync(string id, AssignManagerRequest req)
        {
            var branch = await _context.Branches.FindAsync(id);
            if (branch == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy chi nhánh." };

            branch.ManagerPhone = req.ManagerPhone;

            if (!string.IsNullOrEmpty(req.ManagerPhone))
            {
                var manager = await _context.Users.FirstOrDefaultAsync(u => u.PhoneNumber == req.ManagerPhone);
                branch.ManagerName = manager?.FullName ?? "Không xác định";
            }
            else
            {
                branch.ManagerName = null;
            }

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Gán quản lý thành công!" };
        }
    }
}
