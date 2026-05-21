using System.ComponentModel.DataAnnotations;

namespace VNL_FastFood.Server.Models
{
    public class Branch
    {
        [Key]
        [StringLength(20)]
        public string BranchID { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Code { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        [StringLength(500)]
        public string Address { get; set; } = string.Empty;

        [StringLength(100)]
        public string City { get; set; } = string.Empty;

        [StringLength(20)]
        public string Phone { get; set; } = string.Empty;

        // "active" | "paused" | "closed"
        [StringLength(20)]
        public string Status { get; set; } = "active";

        public DateTime OpeningDate { get; set; } = DateTime.Now;

        [StringLength(20)]
        public string? ManagerPhone { get; set; }

        [StringLength(200)]
        public string? ManagerName { get; set; }
    }
}
