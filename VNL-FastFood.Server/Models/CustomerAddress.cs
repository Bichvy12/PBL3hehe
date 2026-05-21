using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models // Đã sửa namespace
{
    public class CustomerAddress
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int AddressID { get; set; }

        public int CustomerID { get; set; }
        [ForeignKey("CustomerID")]
        public Customer? Customer { get; set; } // Thêm ?

        [StringLength(50)]
        public string Label { get; set; } = "Home";

        [Required, StringLength(100)]
        public string City { get; set; } = "Đà Nẵng";

        [Required, StringLength(100)]
        public string Ward { get; set; } = string.Empty;

        [Required, StringLength(200)]
        public string Street { get; set; } = string.Empty;

        [Required, StringLength(100)]
        public string HouseNumber { get; set; } = string.Empty;

        [StringLength(200)]
        public string? BuildingName { get; set; }

        [StringLength(50)]
        public string? FloorLevel { get; set; }

        [StringLength(100)]
        public string? RoomOrCompany { get; set; }

        [StringLength(500)]
        public string? DeliveryInstructions { get; set; }

        public bool IsDefault { get; set; } = false;
    }
}
