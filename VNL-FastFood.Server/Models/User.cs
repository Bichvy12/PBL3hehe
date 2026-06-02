using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace VNL_FastFood.Server.Models
{
    public class User
    {
        [Key]                     
        [StringLength(20)]
        public string PhoneNumber { get; set; } = string.Empty;
 
        [Required]
        [StringLength(200)]
        public string FullName { get; set; } = string.Empty;
 
        public DateTime BirthDate { get; set; }
 
        [StringLength(500)]
        public string Address { get; set; } = string.Empty;

        public int RoleID { get; set; }

        [StringLength(20)]
        public string StoreID { get; set; } = string.Empty;

        [StringLength(20)]
        public string CitizenID { get; set; } = string.Empty;

        [StringLength(10)]
        public string Gender { get; set; } = string.Empty;

        [StringLength(100)]
        public string Email { get; set; } = string.Empty;
    }
}
