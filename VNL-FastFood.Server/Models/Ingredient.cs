using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class Ingredient
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int IngredientID { get; set; }

        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        [StringLength(50)]
        public string Unit { get; set; } = string.Empty;

        [StringLength(200)]
        public string? Supplier { get; set; }

        // "active" | "inactive"
        [StringLength(20)]
        public string Status { get; set; } = "active";

        [Column(TypeName = "decimal(18,2)")]
        public decimal UnitCost { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal MinStockLevel { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public int? SupplierID { get; set; }

        [ForeignKey(nameof(SupplierID))]
        public Supplier? SupplierNav { get; set; }
    }
}
