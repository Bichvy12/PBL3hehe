namespace VNL_FastFood.Server.DTOs
{
    public class RegisterCustomerRequest
    {
        public string Phone { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
    }

    public class CustomerDto
    {
        public string Phone { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public int LoyaltyPoints { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
