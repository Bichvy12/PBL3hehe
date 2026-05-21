namespace VNL_FastFood.Server.DTOs
{
    public class EmployeeDto
    {
        public string PhoneNumber { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public DateTime BirthDate { get; set; }
        public string Address { get; set; } = string.Empty;
        public string RoleName { get; set; } = string.Empty;
        public string StoreName { get; set; } = string.Empty;
        public bool HasAccount { get; set; }
        public bool IsActive { get; set; }
    }

    public class CreateEmployeeRequest
    {
        public string PhoneNumber { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public DateTime BirthDate { get; set; }
        public string Address { get; set; } = string.Empty;
        public int RoleID { get; set; }
        public string StoreID { get; set; } = string.Empty;

        public bool CreateAccountNow { get; set; } = false;
    }

    public class UpdateEmployeeRequest
    {
        public string FullName { get; set; } = string.Empty;
        public DateTime BirthDate { get; set; }
        public string Address { get; set; } = string.Empty;
        public int RoleID { get; set; }
        public string StoreID { get; set; } = string.Empty;
    }

    public class ServiceResult
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public object? Data { get; set; }
    }
}
