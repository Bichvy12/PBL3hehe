namespace VNL_FastFood.Server.DTOs
{
    // DTO cho Danh m?c
    public class DeliveryCategoryDto
    {
        public string Id { get; set; } = string.Empty;
        public string Key { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int SortOrder { get; set; }
    }

    // DTO cho Món an
    public class DeliveryMenuItemDto
    {
        public string Id { get; set; } = string.Empty;
        public string Sku { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string CategoryKey { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal BasePrice { get; set; }
        public string Image { get; set; } = string.Empty;
        public bool Available { get; set; }
    }
}
