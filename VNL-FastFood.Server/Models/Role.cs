using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace VNL_FastFood.Server.Models
{
    public class Role
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int RoleID { get; set; }
 
        [Required]
        [StringLength(100)]
        public string RoleName { get; set; } = string.Empty;
    }
}
