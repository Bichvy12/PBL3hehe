using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace VNL_FastFood.Server.Models
{
    public class Store
    {
        [Key]                     
        [StringLength(20)]
        public string StoreID { get; set; } = string.Empty;
 
        [Required]
        [StringLength(200)]
        public string StoreName { get; set; } = string.Empty;
 
        [StringLength(500)]
        public string Address { get; set; } = string.Empty;
    }
}
 
