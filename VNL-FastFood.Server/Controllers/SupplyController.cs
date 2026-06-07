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

        private string GetBranchId()
        {
            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value ?? "";
            if (role == "OPERATIONS_DIRECTOR")
            {
                if (Request.Headers.TryGetValue("X-Branch-Id", out var customBranchId) && !string.IsNullOrEmpty(customBranchId))
                {
                    return customBranchId.ToString();
                }
            }
            return User.FindFirst("branchId")?.Value ?? "";
        }

        // -- Ingredients ---------------------------------------

        /// <summary>Danh sach nguyen lieu</summary>
        [HttpGet("ingredients")]
        public async Task<IActionResult> GetIngredients()
            => Ok(await _service.GetIngredientsAsync());

        /// <summary>Them nguyen lieu moi</summary>
        [HttpPost("ingredients")]
        public async Task<IActionResult> CreateIngredient([FromBody] CreateIngredientRequest req)
        {
            var result = await _service.CreateIngredientAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Cap nhat nguyen lieu</summary>
        [HttpPut("ingredients/{id}")]
        public async Task<IActionResult> UpdateIngredient(int id, [FromBody] UpdateIngredientRequest req)
        {
            var result = await _service.UpdateIngredientAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Bat/tat nguyen lieu</summary>
        [HttpPatch("ingredients/{id}/toggle")]
        public async Task<IActionResult> ToggleIngredient(int id)
        {
            var result = await _service.ToggleIngredientStatusAsync(id);
            return result.Success ? Ok(result) : NotFound(result);
        }

        // -- Import Requests -----------------------------------

        /// <summary>Danh sach yeu cau nhap hang (loc theo status: pending|approved|rejected)</summary>
        [HttpGet("import-requests")]
        public async Task<IActionResult> GetImportRequests([FromQuery] string? status = null)
            => Ok(await _service.GetImportRequestsAsync(status));

        /// <summary>Tao yeu cau nhap hang tu chi nhanh</summary>
        [HttpPost("import-requests")]
        public async Task<IActionResult> CreateImportRequest([FromBody] CreateImportRequestRequest req)
        {
            var result = await _service.CreateImportRequestAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Duyet yeu cau nhap hang</summary>
        [HttpPost("import-requests/{id}/approve")]
        public async Task<IActionResult> ApproveImportRequest(int id, [FromBody] ProcessImportRequestRequest req)
        {
            var result = await _service.ApproveImportRequestAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Tu choi yeu cau nhap hang</summary>
        [HttpPost("import-requests/{id}/reject")]
        public async Task<IActionResult> RejectImportRequest(int id, [FromBody] ProcessImportRequestRequest req)
        {
            var result = await _service.RejectImportRequestAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Xac nhan da nhan hang thuc te</summary>
        [HttpPost("import-requests/{id}/receive")]
        public async Task<IActionResult> ConfirmReceipt(int id)
        {
            var result = await _service.ConfirmReceiptAsync(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // -- Transfer Requests ---------------------------------

        /// <summary>Danh sach lich dieu phoi nguyen lieu</summary>
        [HttpGet("transfer-requests")]
        public async Task<IActionResult> GetTransferRequests()
            => Ok(await _service.GetTransferRequestsAsync());

        /// <summary>Tao lich dieu phoi nguyen lieu giua 2 chi nhanh</summary>
        [HttpPost("transfer-requests")]
        public async Task<IActionResult> CreateTransferRequest([FromBody] CreateTransferRequestRequest req)
        {
            var result = await _service.CreateTransferRequestAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Ma tran doi soat ton kho lien chi nhanh</summary>
        [HttpGet("branch-inventory-matrix")]
        public async Task<IActionResult> GetBranchInventoryMatrix()
            => Ok(await _service.GetBranchInventoryMatrixAsync());

        /// <summary>Chi nhanh nguon xac nhan xuat kho</summary>
        [HttpPost("transfer-requests/{id}/dispatch")]
        public async Task<IActionResult> DispatchTransfer(int id)
        {
            var branchId = GetBranchId();
            var result = await _service.DispatchTransferRequestAsync(id, branchId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// <summary>Chi nhanh nhan xac nhan da nhan hang</summary>
        [HttpPost("transfer-requests/{id}/receive")]
        public async Task<IActionResult> ReceiveTransfer(int id)
        {
            var branchId = GetBranchId();
            var result = await _service.ReceiveTransferRequestAsync(id, branchId);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
