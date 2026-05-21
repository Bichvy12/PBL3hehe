using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace VNL_FastFood.Server.Services
{
    public class DashboardService
    {
        private readonly ApplicationDbContext _context;

        public DashboardService(ApplicationDbContext context)
        {
            _context = context;
        }

        /// <summary>Tổng quan KPI doanh nghiệp cho Giám đốc vận hành</summary>
        public async Task<object> GetSummaryAsync()
        {
            var completedOrders = await _context.Orders
                .Where(o => o.Status == "completed")
                .ToListAsync();

            decimal revenue = completedOrders.Sum(o => o.Total);
            int orderCount = completedOrders.Count;
            decimal avgOrderValue = orderCount > 0 ? revenue / orderCount : 0;

            int activeBranches = await _context.Branches.CountAsync(b => b.Status == "active");
            int pausedBranches = await _context.Branches.CountAsync(b => b.Status == "paused");
            int pendingImports = await _context.ImportRequests.CountAsync(r => r.Status == "pending");
            int urgentImports = await _context.ImportRequests.CountAsync(r => r.Priority == "urgent" && r.Status == "pending");

            // Top 5 món bán chạy nhất
            var bestSellers = await _context.OrderItems
                .GroupBy(oi => new { oi.DishID, oi.DishName })
                .Select(g => new
                {
                    productId = g.Key.DishID,
                    productName = g.Key.DishName,
                    quantitySold = g.Sum(x => x.Quantity),
                    contributionRate = 0m
                })
                .OrderByDescending(x => x.quantitySold)
                .Take(5)
                .ToListAsync();

            return new
            {
                ok = true,
                revenue,
                orders = orderCount,
                averageOrderValue = avgOrderValue,
                growthRate = 0,
                activeBranches,
                pausedBranches,
                pendingImportRequests = pendingImports,
                urgentRequestsCount = urgentImports,
                bestSellers,
                topBranches = new List<object>(),
                alerts = new List<object>(),
                kpis = new List<object>()
            };
        }

        /// <summary>Thống kê doanh thu theo ngày</summary>
        public async Task<object> GetRevenueStatsAsync(string period)
        {
            var completedOrders = await _context.Orders
                .Where(o => o.Status == "completed")
                .ToListAsync();

            decimal revenue = completedOrders.Sum(o => o.Total);
            int orderCount = completedOrders.Count;

            return new
            {
                period,
                revenue,
                orders = orderCount,
                averageOrderValue = orderCount > 0 ? revenue / orderCount : 0,
                growthRate = 0
            };
        }

        /// <summary>Hiệu suất từng chi nhánh</summary>
        public async Task<List<object>> GetBranchPerformanceAsync()
        {
            var branches = await _context.Branches.Where(b => b.Status == "active").ToListAsync();
            var result = new List<object>();

            foreach (var b in branches)
            {
                var orders = await _context.Orders
                    .Where(o => o.Status == "completed")
                    .ToListAsync();

                result.Add(new
                {
                    branchId = b.BranchID,
                    branchName = b.Name,
                    revenue = orders.Sum(o => o.Total),
                    orders = orders.Count,
                    growthRate = 0,
                    cancellationRate = 0,
                    avgPreparationTime = 15,
                    customerRating = 4.5
                });
            }

            return result;
        }
    }
}
