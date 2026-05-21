namespace VNL_FastFood.Server.DTOs
{
    public class BranchDto
    {
        public string BranchID { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime OpeningDate { get; set; }
        public string? ManagerPhone { get; set; }
        public string? ManagerName { get; set; }

        // Hi?u su?t hôm nay (tính t? Orders)
        public decimal RevenueToday { get; set; }
        public int OrderToday { get; set; }
        public int StaffCount { get; set; }
    }

    public class CreateBranchRequest
    {
        public string BranchID { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Status { get; set; } = "active";
        public DateTime OpeningDate { get; set; } = DateTime.Now;
        public string? ManagerPhone { get; set; }
    }

    public class UpdateBranchRequest
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Address { get; set; }
        public string? City { get; set; }
        public string? Phone { get; set; }
        public string? Status { get; set; }
        public string? ManagerPhone { get; set; }
    }

    public class AssignManagerRequest
    {
        public string ManagerPhone { get; set; } = string.Empty;
    }
}
