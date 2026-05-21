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

        /// <summary>Lấy ca đang mở (status = "open")</summary>
        public async Task<Shift?> GetActiveShiftAsync()
        {
            return await _context.Shifts
                .Where(s => s.Status == "open")
                .OrderByDescending(s => s.OpenedAt)
                .FirstOrDefaultAsync();
        }

        /// <summary>Lịch sử ca làm việc</summary>
        public async Task<List<Shift>> GetShiftHistoryAsync()
        {
            return await _context.Shifts
                .OrderByDescending(s => s.OpenedAt)
                .Take(50)
                .ToListAsync();
        }

        /// <summary>Mở ca mới</summary>
        public async Task<ServiceResult> OpenShiftAsync(OpenShiftRequest req)
        {
            // Kiểm tra xem có ca nào đang mở hay không
            var existing = await _context.Shifts.AnyAsync(s => s.Status == "open");
            if (existing)
                return new ServiceResult { Success = false, Message = "Đã có ca đang mở. Hãy đóng ca hiện tại trước." };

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
        public async Task<ServiceResult> CloseShiftAsync(int id, CloseShiftRequest req)
        {
            var shift = await _context.Shifts.FindAsync(id);
            if (shift == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy ca làm việc." };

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
