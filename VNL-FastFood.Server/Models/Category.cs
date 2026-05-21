using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace VNL_FastFood.Server.Models
{
    public class Category
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int CategoryID { get; set; }
 
        [Required]
        [StringLength(100)]
        public string CategoryName { get; set; } = string.Empty;
    }
}
