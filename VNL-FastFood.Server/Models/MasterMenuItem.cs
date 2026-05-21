using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class MasterMenuItem
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int MasterMenuItemID { get; set; }

        [Required]
        [StringLength(50)]
        public string SKU { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        [StringLength(100)]
        public string Category { get; set; } = string.Empty;

        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,2)")]
        public decimal BasePrice { get; set; }

        [StringLength(500)]
        public string Image { get; set; } = string.Empty;

        // "active" | "draft" | "inactive"
        [StringLength(20)]
        public string Status { get; set; } = "draft";

        [Column(TypeName = "decimal(5,2)")]
        public decimal TaxRate { get; set; } = 8;

        [Column(TypeName = "decimal(5,2)")]
        public decimal ServiceFeeRate { get; set; } = 2;

        public int AvailableBranches { get; set; }

        public bool IsCombo { get; set; } = false;

        // Ð?ng b? xu?ng chi nhánh
        public bool IsSynced { get; set; } = false;
        public DateTime? LastSyncedAt { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime UpdatedAt { get; set; } = DateTime.Now;
    }
}
