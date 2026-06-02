using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class BranchInventory
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int BranchInventoryID { get; set; }

        [Required]
        [StringLength(20)]
        public string BranchID { get; set; } = string.Empty; // Liên kết với StoreID / BranchID

        public int IngredientID { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Quantity { get; set; } // Số lượng tồn kho thực tế

        public DateTime UpdatedAt { get; set; } = DateTime.Now;

        [ForeignKey(nameof(IngredientID))]
        public Ingredient? Ingredient { get; set; }
    }
}
