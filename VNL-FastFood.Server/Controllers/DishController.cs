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
    public class DishController : ControllerBase
    {
        private readonly DishService _service;
        public DishController(DishService service) => _service = service;

        [HttpGet]
        public IActionResult GetAll() => Ok(_service.GetAllDishes());

        [HttpGet("search")]
        public IActionResult Search([FromQuery] SearchDishRequest req)
            => Ok(_service.SearchDishes(req));

        [HttpPost]
        [Consumes("multipart/form-data")] 
        public async Task<IActionResult> Add([FromForm] CreateDishRequest req)
        {
            var result = await _service.AddDishAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPut("{id}")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Update(int id, [FromForm] UpdateDishRequest req)
        {
            var result = await _service.UpdateDishAsync(id, req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _service.DeleteDishAsync(id);
            return result.Success ? Ok(result) : NotFound(result);
        }

        [HttpGet("categories")]
        public IActionResult GetCategories() => Ok(_service.GetCategories());
    }
}
