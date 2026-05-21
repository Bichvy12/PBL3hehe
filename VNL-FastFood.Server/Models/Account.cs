using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace VNL_FastFood.Server.Models
{
    public class Account
    {
        [Key]                     
        [StringLength(20)]
        public string Username { get; set; } = string.Empty;
 
        [Required]
        [StringLength(100)]
        public string Password { get; set; } = string.Empty;

        [StringLength(20)]
        public string UserPhone { get; set; } = string.Empty;
 
        public bool IsActive { get; set; } = true;
    }
}
