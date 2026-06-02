using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Staff)]
    public class ShiftController : ControllerBase
    {
        private readonly ShiftService _service;
        public ShiftController(ShiftService service) => _service = service;

        [HttpGet("active")]
        public async Task<IActionResult> GetActive()
        {
            var shift = await _service.GetActiveShiftAsync();
            return Ok(shift);
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetHistory()
            => Ok(await _service.GetShiftHistoryAsync());

        [HttpGet("{id}/stats")]
        public async Task<IActionResult> GetStats(int id)
        {
            var stats = await _service.GetShiftStatsAsync(id);
            if (stats == null) return NotFound(new { success = false, message = "Không tìm thấy thống kê ca làm việc." });
            return Ok(stats);
        }

        [HttpPost("open")]
        public async Task<IActionResult> Open([FromBody] OpenShiftRequest req)
        {
            var result = await _service.OpenShiftAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("{id}/close")]
        public async Task<IActionResult> Close(int id, [FromBody] CloseShiftRequest req)
        {
            var result = await _service.CloseShiftAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
