using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class Supplier
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int SupplierID { get; set; }

        [StringLength(50)]
        public string? Code { get; set; }

        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        [StringLength(30)]
        public string Phone { get; set; } = string.Empty;

        [StringLength(200)]
        public string Email { get; set; } = string.Empty;

        [StringLength(500)]
        public string Address { get; set; } = string.Empty;

        [Column(TypeName = "decimal(3,1)")]
        public decimal Rating { get; set; } = 4.5m;

        [StringLength(20)]
        public string Status { get; set; } = "active";

        public int LeadTimeDays { get; set; } = 2;

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
