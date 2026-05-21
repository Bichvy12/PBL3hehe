using System.ComponentModel.DataAnnotations;

namespace VNL_FastFood.Server.Models
{
    public class Customer
    {
        [Key]
        [StringLength(20)]
        public int CustomerID { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        public string FullName { get; set; } = string.Empty;

        // Điểm tích luỹ (100 điểm = 10,000đ)
        public int LoyaltyPoints { get; set; } = 0;

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
