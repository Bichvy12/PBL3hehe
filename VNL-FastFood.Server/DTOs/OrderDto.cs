namespace VNL_FastFood.Server.DTOs
{
    public class CreateOrderRequest
    {
        public string? CustomerPhone { get; set; }
        public string? Note { get; set; }
        public int? ShiftID { get; set; }
        public string? CashierPhone { get; set; }
        public string OrderType { get; set; } = "pos";
    }

    public class AddOrderItemRequest
    {
        public int DishID { get; set; }
        public int Quantity { get; set; }
    }

    public class UpdateOrderItemRequest
    {
        public int Quantity { get; set; }
    }

    public class CheckoutOrderRequest
    {
        public string PaymentMethod { get; set; } = "cash";
        public decimal ReceivedAmount { get; set; }
        public bool PrintReceipt { get; set; } = false;
    }

    public class ApplyPromotionRequest
    {
        public int PromotionID { get; set; }
    }

    public class RedeemPointsRequest
    {
        public int Points { get; set; }
    }

    public class UpdateOrderNoteRequest
    {
        public string? Note { get; set; }
    }
    public class OrderDto
    {
        public int OrderID { get; set; }
        public string OrderCode { get; set; } = string.Empty;
        public string OrderType { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;

        public decimal Subtotal { get; set; }
        public decimal PromotionDiscount { get; set; }
        public decimal LoyaltyDiscount { get; set; }
        public decimal ShippingFee { get; set; }
        public decimal VatAmount { get; set; }
        public decimal Total { get; set; }

        public string? PaymentMethod { get; set; }
        public decimal ReceivedAmount { get; set; }
        public decimal ChangeAmount { get; set; }

        public string? CustomerPhone { get; set; }
        public string? CustomerName { get; set; }
        public int? CustomerPointsSnapshot { get; set; }
        public int? RedeemedPoints { get; set; }

        public int? PromotionID { get; set; }
        public string? PromotionTitle { get; set; }
        public string? Note { get; set; }
        public string? DeliveryAddress { get; set; }

        public int? ShiftID { get; set; }
        public string? CashierPhone { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime? PaidAt { get; set; }

        public List<OrderItemDto> Items { get; set; } = new();
    }

    public class OrderItemDto
    {
        public int OrderItemID { get; set; }
        public int DishID { get; set; }
        public string DishName { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public decimal LineTotal { get; set; }
    }
}
