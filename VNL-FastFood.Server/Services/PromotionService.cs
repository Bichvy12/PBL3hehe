using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class PromotionService
    {
        private readonly ApplicationDbContext _context;

        public PromotionService(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>Lấy các khuyến mãi đang hoạt động</summary>
        public async Task<List<Promotion>> GetActiveAsync(string? channel = null)
        {
            var now = DateTime.Now;
            var query = _context.Promotions
                .Where(p => p.IsActive
                    && (p.StartDate == null || p.StartDate <= now)
                    && (p.EndDate == null || p.EndDate >= now));

            if (!string.IsNullOrEmpty(channel))
            {
                query = query.Where(p => p.ApplicableChannel == "all" || p.ApplicableChannel.ToLower() == channel.ToLower());
            }

            return await query.ToListAsync();
        }

        /// <summary>Lấy tất cả khuyến mãi</summary>
        public async Task<List<Promotion>> GetAllAsync()
        {
            return await _context.Promotions
                .OrderByDescending(p => p.PromotionID)
                .ToListAsync();
        }

        /// <summary>Tạo chương trình khuyến mãi mới</summary>
        public async Task<ServiceResult> CreateAsync(CreatePromotionRequest req)
        {
            var promotion = new Promotion
            {
                Title = req.Title ?? "",
                Code = req.Code?.Trim().ToUpper() ?? "",
                ApplicableChannel = req.ApplicableChannel ?? "all",
                Description = req.Description ?? "",
                DiscountType = req.DiscountType ?? "percent",
                DiscountValue = req.DiscountValue,
                MinSubtotal = req.MinSubtotal,
                IsActive = true,
                StartDate = req.StartDate,
                EndDate = req.EndDate
            };

            _context.Promotions.Add(promotion);
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = "Tạo khuyến mãi thành công!", Data = promotion };
        }

        /// <summary>Truy vấn khuyến mãi hợp lệ theo mã code và kênh bán hàng</summary>
        public async Task<Promotion?> GetActiveByCodeAsync(string code, string channel)
        {
            var now = DateTime.Now;
            return await _context.Promotions
                .FirstOrDefaultAsync(p => p.Code.ToUpper() == code.Trim().ToUpper() 
                    && p.IsActive 
                    && (p.StartDate == null || p.StartDate <= now)
                    && (p.EndDate == null || p.EndDate >= now)
                    && (p.ApplicableChannel == "all" || p.ApplicableChannel.ToLower() == channel.ToLower()));
        }

        /// <summary>Bật/tắt trạng thái khuyến mãi</summary>
        public async Task<ServiceResult> ToggleAsync(int id)
        {
            var promotion = await _context.Promotions.FindAsync(id);
            if (promotion == null)
                return new ServiceResult { Success = false, Message = "Không tìm thấy khuyến mãi." };

            promotion.IsActive = !promotion.IsActive;
            await _context.SaveChangesAsync();

            return new ServiceResult { Success = true, Message = $"Khuyến mãi: {(promotion.IsActive ? "Đang bật" : "Đã tắt")}" };
        }
    }
}
