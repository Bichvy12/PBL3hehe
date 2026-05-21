namespace VNL_FastFood.Server.DTOs
{
    public class DishDto
    {
        public int DishID { get; set; }
        public string DishName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string CategoryName { get; set; } = string.Empty;
        public bool IsAvailable { get; set; }
    }

    public class CreateDishRequest
    {
        public string DishName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Description { get; set; } = string.Empty;
        public int CategoryID { get; set; }

        public IFormFile? Image { get; set; }
    }

    public class UpdateDishRequest
    {
        public string DishName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Description { get; set; } = string.Empty;
        public int CategoryID { get; set; }
        public IFormFile? Image { get; set; } 
    }

    public class SearchDishRequest
    {
        public string? Keyword { get; set; }       
        public decimal? MinPrice { get; set; }       
        public decimal? MaxPrice { get; set; }        
        public int? CategoryID { get; set; }      
    }
}
