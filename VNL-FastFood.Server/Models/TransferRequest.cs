using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class TransferRequest
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int TransferRequestID { get; set; }

        [Required]
        [StringLength(20)]
        public string FromBranchID { get; set; } = string.Empty;

        [StringLength(200)]
        public string FromBranchName { get; set; } = string.Empty;

        [Required]
        [StringLength(20)]
        public string ToBranchID { get; set; } = string.Empty;

        [StringLength(200)]
        public string ToBranchName { get; set; } = string.Empty;

        public int IngredientID { get; set; }

        [StringLength(200)]
        public string IngredientName { get; set; } = string.Empty;

        [StringLength(50)]
        public string Unit { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,2)")]
        public decimal Quantity { get; set; }

        public DateTime ScheduledDate { get; set; }

        // "scheduled" | "in_transit" | "completed" | "cancelled"
        [StringLength(20)]
        public string Status { get; set; } = "scheduled";

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
