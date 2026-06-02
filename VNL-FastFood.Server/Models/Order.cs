using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class Order
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int OrderID { get; set; }

        [StringLength(50)]
        public string OrderCode { get; set; } = string.Empty;

        [StringLength(20)]
        public string OrderType { get; set; } = "pos";

        [StringLength(20)]
        public string Status { get; set; } = "pending";

        [Column(TypeName = "decimal(18,2)")]
        public decimal Subtotal { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal PromotionDiscount { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal LoyaltyDiscount { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal ShippingFee { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal VatAmount { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Total { get; set; }

        [StringLength(30)]
        public string? PaymentMethod { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal ReceivedAmount { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal ChangeAmount { get; set; }

        [StringLength(20)]
        public string? CustomerPhone { get; set; }

        [StringLength(200)]
        public string? CustomerName { get; set; }

        public int? CustomerPointsSnapshot { get; set; }
        public int? RedeemedPoints { get; set; }

        public int? PromotionID { get; set; }

        [StringLength(500)]
        public string? Note { get; set; }

        public int? ShiftID { get; set; }

        [StringLength(20)]
        public string? CashierPhone { get; set; }

        [StringLength(20)]
        public string? StoreID { get; set; }

        [StringLength(500)]
        public string? DeliveryAddress { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime? PaidAt { get; set; }

        public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
    }
}
