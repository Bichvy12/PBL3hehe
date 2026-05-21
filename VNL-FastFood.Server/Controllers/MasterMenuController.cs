using VNL_FastFood.Server.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Director)]
    public class MasterMenuController : ControllerBase
    {
        private readonly MasterMenuService _service;
        public MasterMenuController(MasterMenuService service) => _service = service;

        /// <summary>Danh sách master menu (l?c theo status và isCombo)</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? status = null,
            [FromQuery] bool? isCombo = null)
            => Ok(await _service.GetAllAsync(status, isCombo));

        /// <summary>T?o món master m?i</summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateMasterMenuItemRequest req)
        {
            var result = await _service.CreateAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>C?p nh?t thông tin món master</summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateMasterMenuItemRequest req)
        {
            var result = await _service.UpdateAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>C?p nh?t nhanh giá bán</summary>
        [HttpPatch("{id}/price")]
        public async Task<IActionResult> UpdatePrice(int id, [FromBody] UpdateMenuPriceRequest req)
        {
            var result = await _service.UpdatePriceAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Ngung bán món (inactive)</summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Deactivate(int id)
        {
            var result = await _service.DeactivateAsync(id);
            return result.Success ? Ok(result) : NotFound(result);
        }

        /// <summary>Ð?ng b? master menu xu?ng toàn b? chi nhánh dang active</summary>
        [HttpPost("sync")]
        public async Task<IActionResult> SyncToBranches()
            => Ok(await _service.SyncToBranchesAsync());
    }
}
