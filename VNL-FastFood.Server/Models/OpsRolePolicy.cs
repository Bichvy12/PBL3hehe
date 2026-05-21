using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class OpsRolePolicy
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int RolePolicyID { get; set; }

        [StringLength(80)]
        public string? PolicyKey { get; set; }

        [Required]
        [StringLength(120)]
        public string RoleName { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        /// <summary>JSON string array, ví dụ: ["POS_SELL","SHIFT_MANAGE"]</summary>
        [Required]
        public string PermissionsJson { get; set; } = "[]";

        [StringLength(20)]
        public string Status { get; set; } = "active";
    }
}
