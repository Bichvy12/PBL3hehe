using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
 
namespace VNL_FastFood.Server.Models
{
    public class Dish
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int DishID { get; set; }
 
        [Required]
        [StringLength(200)]
        public string DishName { get; set; } = string.Empty;
 
        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }
 
        [StringLength(500)]
        public string ImagePath { get; set; } = string.Empty;
 
        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        public int CategoryID { get; set; }
 
        public bool IsAvailable { get; set; } = true;
    }
}
