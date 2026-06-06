using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Director)]
    public class BranchController : ControllerBase
    {
        private readonly BranchService _service;
        public BranchController(BranchService service) => _service = service;

        /// <summary>Lấy danh sách tất cả chi nhánh</summary>
        [HttpGet]
        public async Task<IActionResult> GetAll()
            => Ok(await _service.GetAllAsync());

        /// <summary>Chi tiết 1 chi nhánh</summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var branch = await _service.GetByIdAsync(id);
            return branch == null ? NotFound(new { Success = false, Message = "Không tìm thấy chi nhánh." }) : Ok(branch);
        }

        /// <summary>Tạo chi nhánh mới</summary>
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateBranchRequest req)
        {
            var result = await _service.CreateAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Cập nhật chi nhánh</summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, [FromBody] UpdateBranchRequest req)
        {
            var result = await _service.UpdateAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Bật/tắt trạng thái chi nhánh (active / paused)</summary>
        [HttpPatch("{id}/toggle-status")]
        public async Task<IActionResult> ToggleStatus(string id)
        {
            var result = await _service.ToggleStatusAsync(id);
            return result.Success ? Ok(result) : NotFound(result);
        }

        /// <summary>Gán quản lý cho chi nhánh</summary>
        [HttpPatch("{id}/assign-manager")]
        public async Task<IActionResult> AssignManager(string id, [FromBody] AssignManagerRequest req)
        {
            var result = await _service.AssignManagerAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
