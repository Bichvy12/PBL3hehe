using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class ShiftService
    {
        private readonly ApplicationDbContext _context;

        public ShiftService(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>Lấy ca đang mở (status = "open") theo storeId</summary>
        public async Task<Shift?> GetActiveShiftAsync(string? storeId)
        {
            var shift = await _context.Shifts
                .Where(s => s.Status == "open" && s.StoreID == storeId)
                .OrderByDescending(s => s.OpenedAt)
                .FirstOrDefaultAsync();

            if (shift != null)
            {
                // Kiểm tra xem ca có phải từ ngày hôm trước không (khác ngày hiện tại)
                if (shift.OpenedAt.Date != DateTime.Today)
                {
                    // Tự động đóng ca cũ này
                    var totalRevenue = await _context.Orders
                        .Where(o => o.ShiftID == shift.ShiftID && o.Status == "completed")
                        .SumAsync(o => o.Total);

                    shift.Status = "closed";
                    shift.ClosingCash = shift.OpeningCash + totalRevenue;
                    shift.ClosedAt = DateTime.Now;

                    await _context.SaveChangesAsync();
                    return null; // Trả về null để hệ thống POS yêu cầu mở ca mới cho ngày mới
                }
            }

            return shift;
        }

        /// <summary>Lịch sử ca làm việc theo storeId</summary>
        public async Task<List<Shift>> GetShiftHistoryAsync(string? storeId)
        {
            return await _context.Shifts
                .Where(s => s.StoreID == storeId)
                .OrderByDescending(s => s.OpenedAt)
                .Take(50)
                .ToListAsync();
        }

        /// <summary>Lấy thống kê chi tiết của ca làm việc</summary>
        public async Task<ShiftStatsDto?> GetShiftStatsAsync(int shiftId, string? storeId)
        {
            var shift = await _context.Shifts.FindAsync(shiftId);
            if (shift == null) return null;

            if (!string.IsNullOrEmpty(storeId) && shift.StoreID != storeId)
                return null;

            var orders = await _context.Orders
                .Where(o => o.ShiftID == shiftId)
                .ToListAsync();

            var openOrdersCount = orders.Count(o => o.Status == "pending");
            var completedOrders = orders.Where(o => o.Status == "completed").ToList();
            var completedOrdersCount = completedOrders.Count;
            var totalRevenue = completedOrders.Sum(o => o.Total);
            
            // "cash" là tiền mặt, các phương thức khác hoặc không phải "cash" là chuyển khoản
            var cashRevenue = completedOrders.Where(o => o.PaymentMethod == "cash").Sum(o => o.Total);
            var transferRevenue = completedOrders.Where(o => o.PaymentMethod != "cash").Sum(o => o.Total);

            return new ShiftStatsDto
            {
                ShiftID = shiftId,
                OpenOrdersCount = openOrdersCount,
                CompletedOrdersCount = completedOrdersCount,
                TotalRevenue = totalRevenue,
                CashRevenue = cashRevenue,
                TransferRevenue = transferRevenue
            };
        }

        /// <summary>Mở ca mới</summary>
        public async Task<ServiceResult> OpenShiftAsync(OpenShiftRequest req)
        {
            // Kiểm tra và tự động đóng các ca của ngày hôm trước nếu chưa đóng
            var activeShift = await _context.Shifts
                .Where(s => s.Status == "open" && s.StoreID == req.StoreID)
                .OrderByDescending(s => s.OpenedAt)
                .FirstOrDefaultAsync();

            if (activeShift != null)
            {
                if (activeShift.OpenedAt.Date != DateTime.Today)
                {
                    var totalRevenue = await _context.Orders
                        .Where(o => o.ShiftID == activeShift.ShiftID && o.Status == "completed")
                        .SumAsync(o => o.Total);

                    activeShift.Status = "closed";
                    activeShift.ClosingCash = activeShift.OpeningCash + totalRevenue;
                    activeShift.ClosedAt = DateTime.Now;

                    await _context.SaveChangesAsync();
                }
                else
                {
                    return new ServiceResult { Success = false, Message = "Đã có ca đang mở trong ngày hôm nay. Hãy đóng ca hiện tại trước." };
                }
            }

            var shift = new Shift
            {
                ShiftName = req.ShiftName ?? $"Ca {DateTime.Now:dd/MM HH:mm}",
                OpeningCash = req.OpeningCash,
                Status = "open",
                CashierPhone = req.CashierPhone,
                StoreID = req.StoreID,
                OpenedAt = DateTime.Now
            };

            _context.Shifts.Add(shift);
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Mở ca thành công!", Data = shift };
        }

        /// <summary>Đóng ca</summary>
        public async Task<ServiceResult> CloseShiftAsync(int id, CloseShiftRequest req, string? storeId)
        {
            var shift = await _context.Shifts.FindAsync(id);
            if (shift == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy ca làm việc." };

            if (!string.IsNullOrEmpty(storeId) && shift.StoreID != storeId)
                return new ServiceResult { Success = false, Message = "Bạn không có quyền đóng ca làm việc của chi nhánh khác." };

            if (shift.Status == "closed")
                return new ServiceResult { Success = false, Message = "Ca này đã được đóng trước đó." };

            shift.Status = "closed";
            shift.ClosingCash = req.ClosingCash;
            shift.ClosedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Đóng ca thành công!", Data = shift };
        }
    }
}

