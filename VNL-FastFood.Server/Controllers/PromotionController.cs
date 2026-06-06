using VNL_FastFood.Server.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Policy = AuthPolicies.Staff)]
    public class PromotionController : ControllerBase
    {
        private readonly PromotionService _service;
        public PromotionController(PromotionService service) => _service = service;

        [AllowAnonymous]
        [HttpGet("active")]
        public async Task<IActionResult> GetActive([FromQuery] string? channel = null)
            => Ok(await _service.GetActiveAsync(channel));

        [AllowAnonymous]
        [HttpGet("validate")]
        public async Task<IActionResult> Validate([FromQuery] string code, [FromQuery] decimal subtotal, [FromQuery] string channel = "delivery")
        {
            if (string.IsNullOrEmpty(code))
                return BadRequest(new { success = false, message = "Mã khuyến mãi không được trống." });

            var promo = await _service.GetActiveByCodeAsync(code, channel);
            if (promo == null)
                return BadRequest(new { success = false, message = "Mã khuyến mãi không tồn tại hoặc đã hết hạn." });

            if (subtotal < promo.MinSubtotal)
                return BadRequest(new { success = false, message = $"Giá trị đơn hàng chưa đạt tối thiểu {promo.MinSubtotal:N0}đ để áp dụng." });

            decimal discount = 0;
            if (promo.DiscountType == "percent")
            {
                discount = subtotal * promo.DiscountValue / 100m;
            }
            else
            {
                discount = promo.DiscountValue;
            }

            return Ok(new { 
                success = true, 
                message = "Áp dụng mã khuyến mãi thành công.", 
                promotionID = promo.PromotionID,
                title = promo.Title,
                code = promo.Code,
                discountType = promo.DiscountType,
                discountValue = promo.DiscountValue,
                discountAmount = discount,
                minSubtotal = promo.MinSubtotal
            });
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
            => Ok(await _service.GetAllAsync());

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePromotionRequest req)
        {
            var result = await _service.CreateAsync(req);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPatch("{id}/toggle")]
        public async Task<IActionResult> Toggle(int id)
        {
            var result = await _service.ToggleAsync(id);
            return result.Success ? Ok(result) : NotFound(result);
        }
    }
}
