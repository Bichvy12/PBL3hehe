using System;
using System.ComponentModel.DataAnnotations;

namespace VNL_FastFood.Server.Models
{
    public class CustomerFeedback
    {
        [Key]
        public int CustomerFeedbackID { get; set; }

        [Required]
        [StringLength(20)]
        public string BranchID { get; set; } = string.Empty;

        [Required]
        [StringLength(200)]
        public string CustomerName { get; set; } = string.Empty;

        [Range(1, 5)]
        public int Rating { get; set; }

        [Required]
        public string Content { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Status { get; set; } = "new"; // "new", "processing", "resolved"

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
