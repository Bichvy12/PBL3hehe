using System;
using System.Collections.Generic;

namespace VNL_FastFood.Server.DTOs
{
    public class ManagerOrderResponseDto
    {
        public int OrderID { get; set; }
        public string StoreID { get; set; } = string.Empty;
        public string OrderCode { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public string OrderType { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? HandledBy { get; set; }
        public decimal Subtotal { get; set; }
        public decimal Discount { get; set; }
        public decimal Total { get; set; }
        public string? Note { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<ManagerOrderItemDto> Items { get; set; } = new();
    }

    public class ManagerOrderItemDto
    {
        public string Name { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal Price { get; set; }
    }

    public class ManagerBranchMenuDto
    {
        public int MasterMenuItemId { get; set; }
        public int DishId { get; set; }
        public string DishName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string? Image { get; set; }
        public bool IsActiveGlobal { get; set; }
        public bool IsActiveAtBranch { get; set; }
    }

    public class ManagerRevenueDto
    {
        public decimal TotalRevenue { get; set; }
        public int OrderCount { get; set; }
        public decimal AverageOrderValue { get; set; }
        public List<ManagerDailyRevenueDto> DailyRevenue { get; set; } = new();
    }

    public class ManagerDailyRevenueDto
    {
        public string Date { get; set; } = string.Empty; // YYYY-MM-DD
        public decimal Amount { get; set; }
        public int Orders { get; set; }
    }

    public class ManagerTopDishDto
    {
        public int DishId { get; set; }
        public string DishName { get; set; } = string.Empty;
        public int TotalQuantity { get; set; }
        public decimal TotalRevenue { get; set; }
    }

    public class ManagerCustomerDto
    {
        public string Id { get; set; } = string.Empty;
        public string BranchId { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public bool HasOnlineAccount { get; set; }
        public int LoyaltyPoints { get; set; }
        public DateTime? LastOrderAt { get; set; }
    }

    public class UpdateManagerOrderStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }

    public class ManagerFeedbackDto
    {
        public int CustomerFeedbackID { get; set; }
        public string BranchID { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public int Rating { get; set; }
        public string Content { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class UpdateFeedbackStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }
}
