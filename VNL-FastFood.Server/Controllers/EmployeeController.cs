using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.DTOs;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Manager)]
    public class EmployeeController : ControllerBase
    {
        private readonly EmployeeService _service;

        public EmployeeController(EmployeeService service)
        {
            _service = service;
        }

        [HttpGet]
        public IActionResult GetAll()
        {
            var list = _service.GetAllEmployees();
            return Ok(list);
        }

        [HttpGet("search")]
        public IActionResult Search([FromQuery] string keyword)
        {
            var result = _service.SearchEmployees(keyword);
            return Ok(result);
        }

        [HttpPost]
        public IActionResult Add([FromBody] CreateEmployeeRequest req)
        {
            var result = _service.AddEmployeeWithAccount(req);
            if (!result.Success)
                return BadRequest(result);
            return Ok(result);
        }

        [HttpPost("{phone}/create-account")]
        public IActionResult GrantAccount(string phone)
        {
            var result = _service.GrantAccount(phone);
            if (!result.Success)
                return BadRequest(result);
            return Ok(result);
        }

        [HttpPut("{phone}")]
        public IActionResult Update(string phone, [FromBody] UpdateEmployeeRequest req)
        {
            var result = _service.UpdateEmployee(phone, req);
            if (!result.Success)
                return BadRequest(result);
            return Ok(result);
        }

        [HttpDelete("{phone}")]
        public IActionResult Delete(string phone)
        {
            var result = _service.DeleteEmployee(phone);
            if (!result.Success)
                return NotFound(result);
            return Ok(result);
        }

        [HttpGet("roles")]
        public IActionResult GetRoles() => Ok(_service.GetRoles());

        [HttpGet("stores")]
        public IActionResult GetStores() => Ok(_service.GetStores());
    }
}
