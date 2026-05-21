namespace VNL_FastFood.Server.DTOs
{
    // -- Ingredient --------------------------------------------

    public class IngredientDto
    {
        public int IngredientID { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        public string? Supplier { get; set; }
        public int? SupplierID { get; set; }
        public string Status { get; set; } = string.Empty;
        public decimal UnitCost { get; set; }
        public decimal MinStockLevel { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateIngredientRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        public string? Supplier { get; set; }
        public int? SupplierID { get; set; }
        public decimal UnitCost { get; set; }
        public decimal MinStockLevel { get; set; }
    }

    public class UpdateIngredientRequest
    {
        public string? Name { get; set; }
        public string? Unit { get; set; }
        public string? Supplier { get; set; }
        public int? SupplierID { get; set; }
        public string? Status { get; set; }
        public decimal? UnitCost { get; set; }
        public decimal? MinStockLevel { get; set; }
    }

    // -- Import Request ----------------------------------------

    public class ImportRequestDto
    {
        public int ImportRequestID { get; set; }
        public string BranchID { get; set; } = string.Empty;
        public string BranchName { get; set; } = string.Empty;
        public int IngredientID { get; set; }
        public string IngredientName { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? ApprovedBy { get; set; }
        public DateTime RequestedAt { get; set; }
        public DateTime? ProcessedAt { get; set; }
    }

    public class CreateImportRequestRequest
    {
        public string BranchID { get; set; } = string.Empty;
        public int IngredientID { get; set; }
        public decimal Quantity { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Priority { get; set; } = "normal";
    }

    public class ProcessImportRequestRequest
    {
        public string ApprovedBy { get; set; } = string.Empty;
    }

    // -- Transfer Request --------------------------------------

    public class TransferRequestDto
    {
        public int TransferRequestID { get; set; }
        public string FromBranchID { get; set; } = string.Empty;
        public string FromBranchName { get; set; } = string.Empty;
        public string ToBranchID { get; set; } = string.Empty;
        public string ToBranchName { get; set; } = string.Empty;
        public int IngredientID { get; set; }
        public string IngredientName { get; set; } = string.Empty;
        public string Unit { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public DateTime ScheduledDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class CreateTransferRequestRequest
    {
        public string FromBranchID { get; set; } = string.Empty;
        public string ToBranchID { get; set; } = string.Empty;
        public int IngredientID { get; set; }
        public decimal Quantity { get; set; }
        public DateTime ScheduledDate { get; set; }
    }
}
