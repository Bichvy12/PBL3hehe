namespace VNL_FastFood.Server.DTOs
{
    public class OpenShiftRequest
    {
        public string ShiftName { get; set; } = string.Empty;   // "Ca sáng" | "Ca chiều" | "Ca tối"
        public decimal OpeningCash { get; set; }
        public string? CashierPhone { get; set; }
        public string? StoreID { get; set; }
    }

    public class CloseShiftRequest
    {
        public decimal ClosingCash { get; set; }
    }
    public class ShiftDto
    {
        public int ShiftID { get; set; }
        public string ShiftName { get; set; } = string.Empty;
        public decimal OpeningCash { get; set; }
        public decimal? ClosingCash { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? CashierPhone { get; set; }
        public string? StoreID { get; set; }
        public DateTime OpenedAt { get; set; }
        public DateTime? ClosedAt { get; set; }
        public decimal TotalRevenue { get; set; }
        public int TotalOrders { get; set; }
    }

    public class ShiftStatsDto
    {
        public int ShiftID { get; set; }
        public int OpenOrdersCount { get; set; }
        public int CompletedOrdersCount { get; set; }
        public decimal TotalRevenue { get; set; }
        public decimal CashRevenue { get; set; }
        public decimal TransferRevenue { get; set; }
    }
}
