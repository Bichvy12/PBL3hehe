namespace VNL_FastFood.Server.DTOs
{
    public class SupplierDto
    {
        public int SupplierID { get; set; }
        public string? Code { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public decimal Rating { get; set; }
        public string Status { get; set; } = string.Empty;
        public int LeadTimeDays { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateSupplierRequest
    {
        public string? Code { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public decimal Rating { get; set; } = 4.5m;
        public string Status { get; set; } = "active";
        public int LeadTimeDays { get; set; } = 2;
    }

    public class UpdateSupplierRequest
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public string? Address { get; set; }
        public decimal? Rating { get; set; }
        public string? Status { get; set; }
        public int? LeadTimeDays { get; set; }
    }

    public class BomLineDto
    {
        public int BomLineID { get; set; }
        public int MasterMenuItemID { get; set; }
        public int IngredientID { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string IngredientName { get; set; } = string.Empty;
        public decimal Quantity { get; set; }
        public string Unit { get; set; } = string.Empty;
        public decimal WastageRate { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateBomLineRequest
    {
        public int MasterMenuItemID { get; set; }
        public int IngredientID { get; set; }
        public decimal Quantity { get; set; }
        public string Unit { get; set; } = string.Empty;
        public decimal WastageRate { get; set; }
    }

    public class UpdateBomLineRequest
    {
        public decimal? Quantity { get; set; }
        public string? Unit { get; set; }
        public decimal? WastageRate { get; set; }
    }

    public class ChainComboDto
    {
        public int ChainComboID { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal ComboPrice { get; set; }
        public string Status { get; set; } = string.Empty;
        public string ImagePath { get; set; } = string.Empty;
        public List<int> MasterMenuItemIDs { get; set; } = new();
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateChainComboRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal ComboPrice { get; set; }
        public string Status { get; set; } = "draft";
        public string? ImagePath { get; set; }
        public List<int> MasterMenuItemIDs { get; set; } = new();
    }

    public class UpdateChainComboRequest
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public decimal? ComboPrice { get; set; }
        public string? Status { get; set; }
        public string? ImagePath { get; set; }
        public List<int>? MasterMenuItemIDs { get; set; }
    }

    public class RolePolicyDto
    {
        public int RolePolicyID { get; set; }
        public string? PolicyKey { get; set; }
        public string RoleName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public List<string> Permissions { get; set; } = new();
        public string Status { get; set; } = string.Empty;
    }

    public class UpdateRolePolicyRequest
    {
        public string? Description { get; set; }
        public List<string>? Permissions { get; set; }
        public string? Status { get; set; }
    }

    public class PricingPolicyDto
    {
        public int PricingPolicyID { get; set; }
        public string Name { get; set; } = string.Empty;
        public decimal TaxRate { get; set; }
        public decimal ServiceFeeRate { get; set; }
        public DateTime EffectiveFrom { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class UpdatePricingPolicyRequest
    {
        public decimal? TaxRate { get; set; }
        public decimal? ServiceFeeRate { get; set; }
        public DateTime? EffectiveFrom { get; set; }
        public string? Status { get; set; }
    }

    public class ProcessPolicyDto
    {
        public int ProcessPolicyID { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Version { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime UpdatedAt { get; set; }
    }

    public class UpdateProcessPolicyRequest
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? Version { get; set; }
        public string? Status { get; set; }
    }
}
