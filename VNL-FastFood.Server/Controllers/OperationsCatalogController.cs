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
    public class OperationsCatalogController : ControllerBase
    {
        private readonly OperationsCatalogService _service;

        public OperationsCatalogController(OperationsCatalogService service) => _service = service;

        [HttpGet("suppliers")]
        public async Task<IActionResult> GetSuppliers() => Ok(await _service.GetSuppliersAsync());

        [HttpPost("suppliers")]
        public async Task<IActionResult> CreateSupplier([FromBody] CreateSupplierRequest req)
        {
            var result = await _service.CreateSupplierAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPut("suppliers/{id:int}")]
        public async Task<IActionResult> UpdateSupplier(int id, [FromBody] UpdateSupplierRequest req)
        {
            var result = await _service.UpdateSupplierAsync(id, req);
            return result.Success ? Ok(result) : NotFound(result);
        }

        [HttpGet("bom")]
        public async Task<IActionResult> GetBom() => Ok(await _service.GetBomLinesAsync());

        [HttpPost("bom")]
        public async Task<IActionResult> CreateBom([FromBody] CreateBomLineRequest req)
        {
            var result = await _service.CreateBomLineAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPut("bom/{id:int}")]
        public async Task<IActionResult> UpdateBom(int id, [FromBody] UpdateBomLineRequest req)
        {
            var result = await _service.UpdateBomLineAsync(id, req);
            return result.Success ? Ok(result) : NotFound(result);
        }

        [HttpDelete("bom/{id:int}")]
        public async Task<IActionResult> DeleteBom(int id)
        {
            var result = await _service.DeleteBomLineAsync(id);
            return result.Success ? Ok(result) : NotFound(result);
        }

        [HttpGet("combos")]
        public async Task<IActionResult> GetCombos() => Ok(await _service.GetCombosAsync());

        [HttpPost("combos")]
        public async Task<IActionResult> CreateCombo([FromBody] CreateChainComboRequest req)
        {
            var result = await _service.CreateComboAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPut("combos/{id:int}")]
        public async Task<IActionResult> UpdateCombo(int id, [FromBody] UpdateChainComboRequest req)
        {
            var result = await _service.UpdateComboAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("combos/{id:int}")]
        public async Task<IActionResult> DeleteCombo(int id)
        {
            var result = await _service.DeleteComboAsync(id);
            return result.Success ? Ok(result) : NotFound(result);
        }

        [HttpGet("policies/roles")]
        public async Task<IActionResult> GetRolePolicies() => Ok(await _service.GetRolePoliciesAsync());

        [HttpPut("policies/roles/{id:int}")]
        public async Task<IActionResult> UpdateRolePolicy(int id, [FromBody] UpdateRolePolicyRequest req)
        {
            var result = await _service.UpdateRolePolicyAsync(id, req);
            return result.Success ? Ok(result) : NotFound(result);
        }

        [HttpGet("policies/pricing")]
        public async Task<IActionResult> GetPricingPolicies() => Ok(await _service.GetPricingPoliciesAsync());

        [HttpPut("policies/pricing/{id:int}")]
        public async Task<IActionResult> UpdatePricingPolicy(int id, [FromBody] UpdatePricingPolicyRequest req)
        {
            var result = await _service.UpdatePricingPolicyAsync(id, req);
            return result.Success ? Ok(result) : NotFound(result);
        }

        [HttpGet("policies/process")]
        public async Task<IActionResult> GetProcessPolicies() => Ok(await _service.GetProcessPoliciesAsync());

        [HttpPut("policies/process/{id:int}")]
        public async Task<IActionResult> UpdateProcessPolicy(int id, [FromBody] UpdateProcessPolicyRequest req)
        {
            var result = await _service.UpdateProcessPolicyAsync(id, req);
            return result.Success ? Ok(result) : NotFound(result);
        }
    }
}
