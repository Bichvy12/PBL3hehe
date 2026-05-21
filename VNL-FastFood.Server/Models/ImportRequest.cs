using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class ImportRequest
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int ImportRequestID { get; set; }

        [Required]
        [StringLength(20)]
        public string BranchID { get; set; } = string.Empty;

        [StringLength(200)]
        public string BranchName { get; set; } = string.Empty;

        public int IngredientID { get; set; }

        [StringLength(200)]
        public string IngredientName { get; set; } = string.Empty;

        [StringLength(50)]
        public string Unit { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,2)")]
        public decimal Quantity { get; set; }

        [StringLength(500)]
        public string Reason { get; set; } = string.Empty;

        // "normal" | "urgent"
        [StringLength(20)]
        public string Priority { get; set; } = "normal";

        // "pending" | "approved" | "rejected"
        [StringLength(20)]
        public string Status { get; set; } = "pending";

        [StringLength(200)]
        public string? ApprovedBy { get; set; }

        public DateTime RequestedAt { get; set; } = DateTime.Now;
        public DateTime? ProcessedAt { get; set; }
    }
}
