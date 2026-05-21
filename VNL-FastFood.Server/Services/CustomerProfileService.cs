using VNL_FastFood.Server.DTOs;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace VNL_FastFood.Server.Services
{
    public class CustomerProfileService
    {
        public CustomerProfileService() {}
        public async Task<dynamic> GetIngredientsAsync() => new List<IngredientDto>();
        public async Task<dynamic> CreateIngredientAsync(CreateIngredientRequest req) => new { Success = true };
        public async Task<dynamic> UpdateIngredientAsync(int id, UpdateIngredientRequest req) => new { Success = true };
        public async Task<dynamic> ToggleIngredientStatusAsync(int id) => new { Success = true };
        public async Task<dynamic> GetImportRequestsAsync(string status) => new List<ImportRequestDto>();
        public async Task<dynamic> CreateImportRequestAsync(CreateImportRequestRequest req) => new { Success = true };
        public async Task<dynamic> ApproveImportRequestAsync(int id, ProcessImportRequestRequest req) => new { Success = true };
        public async Task<dynamic> RejectImportRequestAsync(int id, ProcessImportRequestRequest req) => new { Success = true };
        public async Task<dynamic> GetTransferRequestsAsync() => new List<TransferRequestDto>();
        public async Task<dynamic> CreateTransferRequestAsync(CreateTransferRequestRequest req) => new { Success = true };

        public async Task<dynamic> GetActiveShiftAsync(string branchId) => null;
        public async Task<dynamic> OpenShiftAsync(OpenShiftRequest req) => new { Success = true };
        public async Task<dynamic> CloseShiftAsync(int id, CloseShiftRequest req) => new { Success = true };

        public async Task<dynamic> GetCustomerOrdersAsync(int customerId) => new List<object>();
        public async Task<dynamic> GetCustomerAddressesAsync(int customerId) => new List<object>();
        public async Task<dynamic> AddCustomerAddressAsync(int customerId, object req) => new { Success = true };
        
        public async Task<dynamic> GetDeliveryCategoriesAsync() => new List<object>();
        public async Task<dynamic> GetDeliveryProductsAsync() => new List<object>();
        public async Task<dynamic> GetActivePromotionsAsync() => new List<object>();
    }
}
