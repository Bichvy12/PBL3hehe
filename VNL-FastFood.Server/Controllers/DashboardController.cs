using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Director)]
    public class DashboardController : ControllerBase
    {
        private readonly DashboardService _service;
        public DashboardController(DashboardService service) => _service = service;

        /// <summary>Tổng quan dashboard (stats + top branches + bestsellers + alerts + KPIs)</summary>
        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
            => Ok(await _service.GetSummaryAsync());

        /// <summary>Doanh thu theo kỳ: today | 7days | month | quarter</summary>
        [HttpGet("revenue")]
        public async Task<IActionResult> GetRevenue([FromQuery] string period = "today")
            => Ok(await _service.GetRevenueStatsAsync(period));

        /// <summary>Hiệu suất chi nhánh theo kỳ</summary>
        [HttpGet("branch-performance")]
        public async Task<IActionResult> GetBranchPerformance([FromQuery] string period = "today")
            => Ok(await _service.GetBranchPerformanceAsync(period));
    }
}
