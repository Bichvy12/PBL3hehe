using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class BomLine
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int BomLineID { get; set; }

        public int MasterMenuItemID { get; set; }

        public int IngredientID { get; set; }

        [StringLength(200)]
        public string ProductName { get; set; } = string.Empty;

        [StringLength(200)]
        public string IngredientName { get; set; } = string.Empty;

        [Column(TypeName = "decimal(18,4)")]
        public decimal Quantity { get; set; }

        [StringLength(50)]
        public string Unit { get; set; } = string.Empty;

        [Column(TypeName = "decimal(7,2)")]
        public decimal WastageRate { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime UpdatedAt { get; set; } = DateTime.Now;
    }
}
