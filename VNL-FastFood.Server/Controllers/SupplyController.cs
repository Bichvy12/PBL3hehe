using VNL_FastFood.Server.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Manager)]
    public class SupplyController : ControllerBase
    {
        private readonly SupplyService _service;
        public SupplyController(SupplyService service) => _service = service;

        // -- Ingredients ---------------------------------------

        /// <summary>Danh sách nguyên li?u</summary>
        [HttpGet("ingredients")]
        public async Task<IActionResult> GetIngredients()
            => Ok(await _service.GetIngredientsAsync());

        /// <summary>Thêm nguyên li?u m?i</summary>
        [HttpPost("ingredients")]
        public async Task<IActionResult> CreateIngredient([FromBody] CreateIngredientRequest req)
        {
            var result = await _service.CreateIngredientAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>C?p nh?t nguyên li?u</summary>
        [HttpPut("ingredients/{id}")]
        public async Task<IActionResult> UpdateIngredient(int id, [FromBody] UpdateIngredientRequest req)
        {
            var result = await _service.UpdateIngredientAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>B?t/t?t nguyên li?u</summary>
        [HttpPatch("ingredients/{id}/toggle")]
        public async Task<IActionResult> ToggleIngredient(int id)
        {
            var result = await _service.ToggleIngredientStatusAsync(id);
            return result.Success ? Ok(result) : NotFound(result);
        }

        // -- Import Requests -----------------------------------

        /// <summary>Danh sách yêu c?u nh?p hàng (l?c theo status: pending|approved|rejected)</summary>
        [HttpGet("import-requests")]
        public async Task<IActionResult> GetImportRequests([FromQuery] string? status = null)
            => Ok(await _service.GetImportRequestsAsync(status));

        /// <summary>T?o yêu c?u nh?p hàng t? chi nhánh</summary>
        [HttpPost("import-requests")]
        public async Task<IActionResult> CreateImportRequest([FromBody] CreateImportRequestRequest req)
        {
            var result = await _service.CreateImportRequestAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Duy?t yêu c?u nh?p hàng</summary>
        [HttpPost("import-requests/{id}/approve")]
        public async Task<IActionResult> ApproveImportRequest(int id, [FromBody] ProcessImportRequestRequest req)
        {
            var result = await _service.ApproveImportRequestAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>T? ch?i yêu c?u nh?p hàng</summary>
        [HttpPost("import-requests/{id}/reject")]
        public async Task<IActionResult> RejectImportRequest(int id, [FromBody] ProcessImportRequestRequest req)
        {
            var result = await _service.RejectImportRequestAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // -- Transfer Requests ---------------------------------

        /// <summary>Danh sách l?ch di?u ph?i nguyên li?u</summary>
        [HttpGet("transfer-requests")]
        public async Task<IActionResult> GetTransferRequests()
            => Ok(await _service.GetTransferRequestsAsync());

        /// <summary>T?o l?ch di?u ph?i nguyên li?u gi?a 2 chi nhánh</summary>
        [HttpPost("transfer-requests")]
        public async Task<IActionResult> CreateTransferRequest([FromBody] CreateTransferRequestRequest req)
        {
            var result = await _service.CreateTransferRequestAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
