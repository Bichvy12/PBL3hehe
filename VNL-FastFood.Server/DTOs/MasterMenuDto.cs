namespace VNL_FastFood.Server.DTOs
{
    public class MasterMenuItemDto
    {
        public int MasterMenuItemID { get; set; }
        public string SKU { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal BasePrice { get; set; }
        public string Image { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public decimal TaxRate { get; set; }
        public decimal ServiceFeeRate { get; set; }
        public int AvailableBranches { get; set; }
        public bool IsCombo { get; set; }
        public bool IsSynced { get; set; }
        public DateTime? LastSyncedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateMasterMenuItemRequest
    {
        public string SKU { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal BasePrice { get; set; }
        public string Image { get; set; } = string.Empty;
        public string Status { get; set; } = "draft";
        public decimal TaxRate { get; set; } = 8;
        public decimal ServiceFeeRate { get; set; } = 2;
        public int AvailableBranches { get; set; }
        public bool IsCombo { get; set; } = false;
    }

    public class UpdateMasterMenuItemRequest
    {
        public string? Name { get; set; }
        public string? Category { get; set; }
        public string? Description { get; set; }
        public decimal? BasePrice { get; set; }
        public string? Image { get; set; }
        public string? Status { get; set; }
        public decimal? TaxRate { get; set; }
        public decimal? ServiceFeeRate { get; set; }
        public int? AvailableBranches { get; set; }
    }

    public class UpdateMenuPriceRequest
    {
        public decimal BasePrice { get; set; }
    }

    public class SyncMenuResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public int SyncedCount { get; set; }
        public DateTime SyncedAt { get; set; }
    }
}
