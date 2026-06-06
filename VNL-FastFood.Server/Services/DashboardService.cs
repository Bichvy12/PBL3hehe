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
            var today = DateTime.Today;
            var todayStart = today;
            var todayEnd = today.AddDays(1);

            var completedOrders = await _context.Orders
                .Where(o => o.Status == "completed" && o.PaidAt >= todayStart && o.PaidAt < todayEnd)
                .ToListAsync();

            decimal revenue = completedOrders.Sum(o => o.Total);
            int orderCount = completedOrders.Count;
            decimal avgOrderValue = orderCount > 0 ? revenue / orderCount : 0;

            int activeBranches = await _context.Branches.CountAsync(b => b.Status == "active");
            int pausedBranches = await _context.Branches.CountAsync(b => b.Status == "paused");
            int pendingImports = await _context.ImportRequests.CountAsync(r => r.Status == "pending");
            int urgentImports = await _context.ImportRequests.CountAsync(r => r.Priority == "urgent" && r.Status == "pending");

            var completedOrdersQuery = _context.Orders
                .Where(o => o.Status == "completed" && o.PaidAt >= todayStart && o.PaidAt < todayEnd);
            var bestSellers = await GetBestSellersForPeriodAsync(completedOrdersQuery);

            var periodOrdersQuery = _context.Orders
                .Where(o => o.CreatedAt >= todayStart && o.CreatedAt < todayEnd);
            var kpis = await GetKpisForPeriodAsync(periodOrdersQuery);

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
                kpis
            };
        }

        /// <summary>Thống kê doanh thu theo ngày</summary>
        public async Task<object> GetRevenueStatsAsync(string period)
        {
            var completedOrdersQuery = _context.Orders
                .Where(o => o.Status == "completed");

            completedOrdersQuery = FilterCompletedOrdersByPeriod(completedOrdersQuery, period);

            var completedOrders = await completedOrdersQuery.ToListAsync();

            decimal revenue = completedOrders.Sum(o => o.Total);
            int orderCount = completedOrders.Count;

            var bestSellers = await GetBestSellersForPeriodAsync(completedOrdersQuery);

            var kpisQuery = _context.Orders.AsQueryable();
            kpisQuery = FilterOrdersByPeriod(kpisQuery, period);
            var kpis = await GetKpisForPeriodAsync(kpisQuery);

            return new
            {
                period,
                revenue,
                orders = orderCount,
                averageOrderValue = orderCount > 0 ? revenue / orderCount : 0,
                growthRate = 0,
                bestSellers,
                kpis
            };
        }

        /// <summary>Hiệu suất từng chi nhánh theo kỳ</summary>
        public async Task<List<object>> GetBranchPerformanceAsync(string period = "today")
        {
            var branches = await _context.Branches.Where(b => b.Status == "active").ToListAsync();
            var result = new List<object>();

            foreach (var b in branches)
            {
                var branchOrdersQuery = _context.Orders
                    .Where(o => o.StoreID == b.BranchID);

                // Filter completed orders by PaidAt for revenue/orders calculations
                var completedOrdersQuery = FilterCompletedOrdersByPeriod(
                    branchOrdersQuery.Where(o => o.Status == "completed"),
                    period
                );
                var completedOrders = await completedOrdersQuery.ToListAsync();

                // Filter all orders by CreatedAt for KPIs like cancellation rate
                var branchOrdersQueryForKpi = FilterOrdersByPeriod(branchOrdersQuery, period);
                var branchOrders = await branchOrdersQueryForKpi.ToListAsync();

                var rejectedCount = branchOrders.Count(o => o.Status == "rejected" || o.Status == "cancelled");
                var totalOrdersCount = branchOrders.Count;

                var feedbacks = await _context.CustomerFeedbacks
                    .Where(f => f.BranchID == b.BranchID)
                    .ToListAsync();

                double avgRating = feedbacks.Any() ? feedbacks.Average(f => f.Rating) : 0.0;
                double cancellationRate = totalOrdersCount > 0 
                    ? (double)rejectedCount / totalOrdersCount * 100 
                    : 0;

                result.Add(new
                {
                    branchId = b.BranchID,
                    branchName = b.Name,
                    revenue = completedOrders.Sum(o => o.Total),
                    orders = completedOrders.Count,
                    growthRate = 0,
                    cancellationRate = Math.Round(cancellationRate, 1),
                    customerRating = Math.Round(avgRating, 1)
                });
            }

            return result;
        }

        private IQueryable<Order> FilterOrdersByPeriod(IQueryable<Order> query, string period)
        {
            var today = DateTime.Today;
            return period.ToLower() switch
            {
                "today" => query.Where(o => o.CreatedAt >= today && o.CreatedAt < today.AddDays(1)),
                "7days" => query.Where(o => o.CreatedAt >= today.AddDays(-6) && o.CreatedAt < today.AddDays(1)),
                "month" => query.Where(o => o.CreatedAt >= new DateTime(today.Year, today.Month, 1) && o.CreatedAt < new DateTime(today.Year, today.Month, 1).AddMonths(1)),
                "quarter" => query.Where(o => o.CreatedAt >= new DateTime(today.Year, ((today.Month - 1) / 3) * 3 + 1, 1) && o.CreatedAt < new DateTime(today.Year, ((today.Month - 1) / 3) * 3 + 1, 1).AddMonths(3)),
                _ => query
            };
        }

        private IQueryable<Order> FilterCompletedOrdersByPeriod(IQueryable<Order> query, string period)
        {
            var today = DateTime.Today;
            return period.ToLower() switch
            {
                "today" => query.Where(o => o.PaidAt >= today && o.PaidAt < today.AddDays(1)),
                "7days" => query.Where(o => o.PaidAt >= today.AddDays(-6) && o.PaidAt < today.AddDays(1)),
                "month" => query.Where(o => o.PaidAt >= new DateTime(today.Year, today.Month, 1) && o.PaidAt < new DateTime(today.Year, today.Month, 1).AddMonths(1)),
                "quarter" => query.Where(o => o.PaidAt >= new DateTime(today.Year, ((today.Month - 1) / 3) * 3 + 1, 1) && o.PaidAt < new DateTime(today.Year, ((today.Month - 1) / 3) * 3 + 1, 1).AddMonths(3)),
                _ => query
            };
        }

        private async Task<List<object>> GetBestSellersForPeriodAsync(IQueryable<Order> completedOrdersQuery)
        {
            var bestSellers = await _context.OrderItems
                .Where(oi => completedOrdersQuery.Select(o => o.OrderID).Contains(oi.OrderID))
                .GroupBy(oi => new { oi.DishID, oi.DishName })
                .Select(g => new
                {
                    productId = g.Key.DishID.ToString(),
                    productName = g.Key.DishName,
                    quantitySold = g.Sum(x => x.Quantity),
                    contributionRate = 0m
                })
                .OrderByDescending(x => x.quantitySold)
                .Take(5)
                .ToListAsync();

            var totalQuantity = await _context.OrderItems
                .Where(oi => completedOrdersQuery.Select(o => o.OrderID).Contains(oi.OrderID))
                .SumAsync(oi => (int?)oi.Quantity) ?? 0;

            var bestSellersWithContribution = bestSellers.Select(x => new
            {
                productId = x.productId,
                productName = x.productName,
                quantitySold = x.quantitySold,
                contributionRate = totalQuantity > 0 ? Math.Round((decimal)x.quantitySold / totalQuantity * 100, 1) : 0m
            }).Cast<object>().ToList();

            return bestSellersWithContribution;
        }

        private async Task<List<object>> GetKpisForPeriodAsync(IQueryable<Order> periodOrdersQuery)
        {
            var orders = await periodOrdersQuery.ToListAsync();
            var totalCount = orders.Count;
            var rejectedCount = orders.Count(o => o.Status == "rejected" || o.Status == "cancelled");
            double cancellationRate = totalCount > 0 ? (double)rejectedCount / totalCount * 100 : 0.0;

            var totalInventory = await _context.BranchInventories.CountAsync();
            var outOfStock = await _context.BranchInventories.CountAsync(i => i.Quantity <= 0);
            double outOfStockRate = totalInventory > 0 ? (double)outOfStock / totalInventory * 100 : 0.0;

            var feedbacks = await _context.CustomerFeedbacks.ToListAsync();
            double avgRating = feedbacks.Any() ? feedbacks.Average(f => f.Rating) : 0.0;

            return new List<object>
            {
                new {
                    id = "kpi-002",
                    name = "Tỷ lệ hủy đơn",
                    value = Math.Round(cancellationRate, 1),
                    target = 2.0,
                    unit = "%",
                    status = cancellationRate <= 2.0 ? "good" : cancellationRate <= 5.0 ? "warning" : "critical"
                },
                new {
                    id = "kpi-003",
                    name = "Tỷ lệ hết món",
                    value = Math.Round(outOfStockRate, 1),
                    target = 3.0,
                    unit = "%",
                    status = outOfStockRate <= 3.0 ? "good" : outOfStockRate <= 6.0 ? "warning" : "critical"
                },
                new {
                    id = "kpi-004",
                    name = "Điểm hài lòng khách hàng",
                    value = Math.Round(avgRating, 1),
                    target = 4.6,
                    unit = "/5",
                    status = avgRating >= 4.6 ? "good" : avgRating >= 4.0 ? "warning" : "critical"
                },
                new {
                    id = "kpi-005",
                    name = "Tỷ lệ đồng bộ menu thành công",
                    value = 100.0,
                    target = 98.0,
                    unit = "%",
                    status = "good"
                }
            };
        }
    }
}
