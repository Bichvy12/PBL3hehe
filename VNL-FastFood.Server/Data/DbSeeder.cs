using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Models;
using VNL_FastFood.Server.Services;

namespace VNL_FastFood.Server.Data
{
    public static class DbSeeder
    {
        public static void Seed(ApplicationDbContext context, PasswordHasherService hasher)
        {
            // 1. Ensure Roles
            var roles = new[]
            {
                new Role { RoleID = 1, RoleName = "Quản lý" },
                new Role { RoleID = 2, RoleName = "Thu ngân" },
                new Role { RoleID = 3, RoleName = "Phục vụ" },
                new Role { RoleID = 4, RoleName = "Bếp" },
                new Role { RoleID = 5, RoleName = "Giám đốc vận hành" }
            };

            foreach (var r in roles)
            {
                if (!context.Roles.Any(x => x.RoleID == r.RoleID))
                {
                    try
                    {
                        context.Database.ExecuteSqlRaw($"SET IDENTITY_INSERT Roles ON; INSERT INTO Roles (RoleID, RoleName) VALUES ({r.RoleID}, N'{r.RoleName}'); SET IDENTITY_INSERT Roles OFF;");
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"[DbSeeder] Error seeding role {r.RoleName}: {ex.Message}");
                    }
                }
            }

            // 2. Ensure Stores
            var stores = new[]
            {
                new Store { StoreID = "S001", StoreName = "Chi nhánh Huế - Lê Lợi", Address = "12 Lê Lợi, TP. Huế" },
                new Store { StoreID = "S002", StoreName = "Chi nhánh Huế - Hùng Vương", Address = "45 Hùng Vương, TP. Huế" }
            };

            foreach (var s in stores)
            {
                if (!context.Stores.Any(x => x.StoreID == s.StoreID))
                {
                    context.Stores.Add(s);
                    // Automatically sync to Branches table as well
                    if (!context.Branches.Any(b => b.BranchID == s.StoreID))
                    {
                        context.Branches.Add(new Branch
                        {
                            BranchID = s.StoreID,
                            Code = "CN_" + s.StoreID,
                            Name = s.StoreName,
                            Address = s.Address,
                            City = "Huế",
                            Phone = "0905001000",
                            Status = "active",
                            OpeningDate = DateTime.Now
                        });
                    }
                }
            }
            context.SaveChanges();

            // 3. Ensure Users and Accounts
            var seedUsers = new[]
            {
                new { Phone = "0905000000", Name = "Văn Hoàng Nam", RoleID = 5, StoreID = "S001", Username = "operations.director", Pwd = "123456" },
                new { Phone = "0905001001", Name = "Nguyễn Tiến Lộc", RoleID = 1, StoreID = "S001", Username = "manager.haichau", Pwd = "123456" },
                new { Phone = "0905123456", Name = "Trần Minh Khang", RoleID = 2, StoreID = "S001", Username = "khang.cashier", Pwd = "123456" },
                new { Phone = "0914333444", Name = "Lê Bảo Ngọc", RoleID = 4, StoreID = "S001", Username = "ngoc.kitchen", Pwd = "123456" }
            };

            foreach (var u in seedUsers)
            {
                if (!context.Users.Any(x => x.PhoneNumber == u.Phone))
                {
                    context.Users.Add(new User
                    {
                        PhoneNumber = u.Phone,
                        FullName = u.Name,
                        BirthDate = DateTime.Parse("1995-01-01"),
                        Address = "Huế",
                        RoleID = u.RoleID,
                        StoreID = u.StoreID
                    });
                }

                if (!context.Accounts.Any(x => x.Username == u.Username))
                {
                    context.Accounts.Add(new Account
                    {
                        Username = u.Username,
                        Password = hasher.Hash(u.Pwd),
                        UserPhone = u.Phone,
                        IsActive = true
                    });
                }
            }
            context.SaveChanges();

            // 4. Ensure Categories
            var categories = new[]
            {
                new Category { CategoryID = 1, CategoryName = "Burger" },
                new Category { CategoryID = 2, CategoryName = "Gà rán" },
                new Category { CategoryID = 3, CategoryName = "Đồ uống" },
                new Category { CategoryID = 4, CategoryName = "Khoai tây" }
            };

            foreach (var c in categories)
            {
                if (!context.Categories.Any(x => x.CategoryID == c.CategoryID))
                {
                    try
                    {
                        context.Database.ExecuteSqlRaw($"SET IDENTITY_INSERT Categories ON; INSERT INTO Categories (CategoryID, CategoryName) VALUES ({c.CategoryID}, N'{c.CategoryName}'); SET IDENTITY_INSERT Categories OFF;");
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"[DbSeeder] Error seeding category {c.CategoryName}: {ex.Message}");
                    }
                }
            }
            context.SaveChanges();

            // 5. Ensure MasterMenuItems
            if (!context.MasterMenuItems.Any())
            {
                context.MasterMenuItems.AddRange(new[]
                {
                    new MasterMenuItem
                    {
                        SKU = "MM-B001", Name = "Burger Bò Phô Mai Kem", Category = "Burger", Description = "Burger với thịt bò nhập khẩu và phô mai kem Thụy Sĩ mềm mại thơm ngậy",
                        BasePrice = 65000, Image = "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500", Status = "active", TaxRate = 8, ServiceFeeRate = 2, AvailableBranches = 2, IsCombo = false
                    },
                    new MasterMenuItem
                    {
                        SKU = "MM-B002", Name = "Burger Gà Giòn Sốt Cay", Category = "Burger", Description = "Burger má đùi gà chiên giòn rụm kết hợp sốt ớt Hàn Quốc cay nồng",
                        BasePrice = 55000, Image = "https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=500", Status = "active", TaxRate = 8, ServiceFeeRate = 2, AvailableBranches = 2, IsCombo = false
                    },
                    new MasterMenuItem
                    {
                        SKU = "MM-C001", Name = "Gà Rán Giòn Cay (1 miếng)", Category = "Gà rán", Description = "Gà rán vàng ươm tẩm ướp gia vị cay độc quyền của VNL FastFood",
                        BasePrice = 39000, Image = "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=500", Status = "active", TaxRate = 8, ServiceFeeRate = 2, AvailableBranches = 2, IsCombo = false
                    },
                    new MasterMenuItem
                    {
                        SKU = "MM-D001", Name = "Nước ngọt Coca-Cola Lon", Category = "Đồ uống", Description = "Coca-Cola lon 320ml mát lạnh sảng khoái",
                        BasePrice = 15000, Image = "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500", Status = "active", TaxRate = 8, ServiceFeeRate = 2, AvailableBranches = 2, IsCombo = false
                    },
                    new MasterMenuItem
                    {
                        SKU = "MM-D002", Name = "Trà Đào Cam Sả", Category = "Đồ uống", Description = "Trà đào thơm ngọt pha chút chua dịu của cam và hương sả nồng nàn",
                        BasePrice = 29000, Image = "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500", Status = "active", TaxRate = 8, ServiceFeeRate = 2, AvailableBranches = 2, IsCombo = false
                    },
                    new MasterMenuItem
                    {
                        SKU = "MM-F001", Name = "Khoai Tây Chiên Lắc Phô Mai", Category = "Khoai tây", Description = "Khoai tây chiên vàng giòn lắc với bột phô mai mặn ngọt béo ngậy",
                        BasePrice = 25000, Image = "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500", Status = "active", TaxRate = 8, ServiceFeeRate = 2, AvailableBranches = 2, IsCombo = false
                    }
                });
                context.SaveChanges();
            }

            // 6. Ensure local store Dishes (sync Master Menu to local store Dishes)
            if (!context.Dishes.Any())
            {
                var masterItems = context.MasterMenuItems.Where(m => m.Status == "active").ToList();
                foreach (var item in masterItems)
                {
                    context.Dishes.Add(new Dish
                    {
                        DishName = item.Name,
                        Price = item.BasePrice,
                        Description = item.Description,
                        ImagePath = item.Image,
                        IsAvailable = true,
                        CategoryID = item.Category switch
                        {
                            "Burger" => 1,
                            "Gà rán" => 2,
                            "Đồ uống" => 3,
                            "Khoai tây" => 4,
                            _ => 1
                        }
                    });
                }
                context.SaveChanges();
            }

            // 7. Ensure Suppliers
            if (!context.Suppliers.Any())
            {
                context.Suppliers.AddRange(new[]
                {
                    new Supplier { Code = "SUP-001", Name = "Nhà cung cấp Nguyên liệu Miền Trung", Phone = "0987111222", Email = "mientrung@supplier.vn", Address = "KCN Phú Bài, Thừa Thiên Huế", Rating = 4.8m, Status = "active", LeadTimeDays = 1 },
                    new Supplier { Code = "SUP-002", Name = "Hãng nước giải khát Coca-Cola VN", Phone = "0987333444", Email = "cocacola@supplier.vn", Address = "KCN Liên Chiểu, Đà Nẵng", Rating = 4.9m, Status = "active", LeadTimeDays = 2 }
                });
                context.SaveChanges();
            }

            // 8. Ensure Ingredients
            if (!context.Ingredients.Any())
            {
                var sup1 = context.Suppliers.First(s => s.Code == "SUP-001");
                var sup2 = context.Suppliers.First(s => s.Code == "SUP-002");
                context.Ingredients.AddRange(new[]
                {
                    new Ingredient { Name = "Vỏ bánh Burger", Unit = "Cái", Supplier = sup1.Name, SupplierID = sup1.SupplierID, UnitCost = 3000, MinStockLevel = 100, Status = "active" },
                    new Ingredient { Name = "Thịt bò patty", Unit = "Miếng", Supplier = sup1.Name, SupplierID = sup1.SupplierID, UnitCost = 15000, MinStockLevel = 50, Status = "active" },
                    new Ingredient { Name = "Má đùi gà tẩm bột", Unit = "Miếng", Supplier = sup1.Name, SupplierID = sup1.SupplierID, UnitCost = 12000, MinStockLevel = 80, Status = "active" },
                    new Ingredient { Name = "Syrup Coca-Cola", Unit = "Lít", Supplier = sup2.Name, SupplierID = sup2.SupplierID, UnitCost = 35000, MinStockLevel = 10, Status = "active" },
                    new Ingredient { Name = "Khoai tây cọng đông lạnh", Unit = "Kg", Supplier = sup1.Name, SupplierID = sup1.SupplierID, UnitCost = 45000, MinStockLevel = 20, Status = "active" }
                });
                context.SaveChanges();
            }

            // 9. Ensure BOM Lines
            if (!context.BomLines.Any())
            {
                var burger1 = context.MasterMenuItems.FirstOrDefault(m => m.SKU == "MM-B001");
                var burger2 = context.MasterMenuItems.FirstOrDefault(m => m.SKU == "MM-B002");
                var fries = context.MasterMenuItems.FirstOrDefault(m => m.SKU == "MM-F001");

                var ingBun = context.Ingredients.FirstOrDefault(i => i.Name == "Vỏ bánh Burger");
                var ingBeef = context.Ingredients.FirstOrDefault(i => i.Name == "Thịt bò patty");
                var ingChicken = context.Ingredients.FirstOrDefault(i => i.Name == "Má đùi gà tẩm bột");
                var ingFries = context.Ingredients.FirstOrDefault(i => i.Name == "Khoai tây cọng đông lạnh");

                if (burger1 != null && ingBun != null && ingBeef != null)
                {
                    context.BomLines.AddRange(new[]
                    {
                        new BomLine { MasterMenuItemID = burger1.MasterMenuItemID, IngredientID = ingBun.IngredientID, ProductName = burger1.Name, IngredientName = ingBun.Name, Quantity = 1m, Unit = ingBun.Unit, WastageRate = 2m },
                        new BomLine { MasterMenuItemID = burger1.MasterMenuItemID, IngredientID = ingBeef.IngredientID, ProductName = burger1.Name, IngredientName = ingBeef.Name, Quantity = 1m, Unit = ingBeef.Unit, WastageRate = 5m }
                    });
                }

                if (burger2 != null && ingBun != null && ingChicken != null)
                {
                    context.BomLines.AddRange(new[]
                    {
                        new BomLine { MasterMenuItemID = burger2.MasterMenuItemID, IngredientID = ingBun.IngredientID, ProductName = burger2.Name, IngredientName = ingBun.Name, Quantity = 1m, Unit = ingBun.Unit, WastageRate = 2m },
                        new BomLine { MasterMenuItemID = burger2.MasterMenuItemID, IngredientID = ingChicken.IngredientID, ProductName = burger2.Name, IngredientName = ingChicken.Name, Quantity = 1m, Unit = ingChicken.Unit, WastageRate = 4m }
                    });
                }

                if (fries != null && ingFries != null)
                {
                    context.BomLines.Add(new BomLine
                    {
                        MasterMenuItemID = fries.MasterMenuItemID, IngredientID = ingFries.IngredientID, ProductName = fries.Name, IngredientName = ingFries.Name, Quantity = 0.2m, Unit = ingFries.Unit, WastageRate = 10m
                    });
                }

                context.SaveChanges();
            }

            // 10. Ensure Branch Inventory
            if (!context.BranchInventories.Any())
            {
                var ingBun = context.Ingredients.FirstOrDefault(i => i.Name == "Vỏ bánh Burger");
                var ingBeef = context.Ingredients.FirstOrDefault(i => i.Name == "Thịt bò patty");
                var ingChicken = context.Ingredients.FirstOrDefault(i => i.Name == "Má đùi gà tẩm bột");
                var ingFries = context.Ingredients.FirstOrDefault(i => i.Name == "Khoai tây cọng đông lạnh");

                if (ingBun != null && ingBeef != null && ingChicken != null && ingFries != null)
                {
                    context.BranchInventories.AddRange(new[]
                    {
                        // S001
                        new BranchInventory { BranchID = "S001", IngredientID = ingBun.IngredientID, Quantity = 50m, UpdatedAt = DateTime.Now },
                        new BranchInventory { BranchID = "S001", IngredientID = ingBeef.IngredientID, Quantity = 30m, UpdatedAt = DateTime.Now },
                        new BranchInventory { BranchID = "S001", IngredientID = ingChicken.IngredientID, Quantity = 40m, UpdatedAt = DateTime.Now },
                        new BranchInventory { BranchID = "S001", IngredientID = ingFries.IngredientID, Quantity = 10m, UpdatedAt = DateTime.Now },

                        // S002
                        new BranchInventory { BranchID = "S002", IngredientID = ingBun.IngredientID, Quantity = 20m, UpdatedAt = DateTime.Now },
                        new BranchInventory { BranchID = "S002", IngredientID = ingBeef.IngredientID, Quantity = 15m, UpdatedAt = DateTime.Now }
                    });
                    context.SaveChanges();
                }
            }


            // 12. Ensure Promotions
            if (!context.Promotions.Any())
            {
                context.Promotions.AddRange(new[]
                {
                    new Promotion
                    {
                        Title = "WELCOME25",
                        Code = "WELCOME25",
                        Description = "Giảm 25.000đ cho đơn đầu tiên từ 120.000đ.",
                        DiscountType = "fixed",
                        DiscountValue = 25000,
                        MinSubtotal = 120000,
                        IsActive = true,
                        StartDate = DateTime.Now.AddDays(-10),
                        EndDate = DateTime.Now.AddDays(30),
                        ApplicableChannel = "delivery"
                    },
                    new Promotion
                    {
                        Title = "FREESHIPDN",
                        Code = "FREESHIPDN",
                        Description = "Miễn phí ship tối đa 20.000đ cho khu vực được hỗ trợ.",
                        DiscountType = "fixed",
                        DiscountValue = 20000,
                        MinSubtotal = 99000,
                        IsActive = true,
                        StartDate = DateTime.Now.AddDays(-10),
                        EndDate = DateTime.Now.AddDays(30),
                        ApplicableChannel = "delivery"
                    },
                    new Promotion
                    {
                        Title = "VNLFAST10",
                        Code = "VNLFAST10",
                        Description = "Giảm 10% cho đơn hàng đạt tối thiểu 100.000đ.",
                        DiscountType = "percent",
                        DiscountValue = 10,
                        MinSubtotal = 100000,
                        IsActive = true,
                        StartDate = DateTime.Now.AddDays(-10),
                        EndDate = DateTime.Now.AddDays(30),
                        ApplicableChannel = "all"
                    }
                });
                context.SaveChanges();
            }

            // 13. Ensure Bích Vy Bùi Thị's feedback exists (restoring if deleted)
            if (!context.CustomerFeedbacks.Any(fb => fb.CustomerName == "Bích Vy Bùi Thị"))
            {
                var bvFeedback = new CustomerFeedback
                {
                    BranchID = "S001",
                    CustomerName = "Bích Vy Bùi Thị",
                    Rating = 5,
                    Content = "Đồ ăn ngon, hợp ý giao hàng nhanh",
                    Status = "new",
                    CreatedAt = DateTime.Parse("2026-06-03T18:51:04.370")
                };
                context.CustomerFeedbacks.Add(bvFeedback);
                context.SaveChanges();
            }

            // Clean up fake feedbacks (only keep reviews from customers with actual orders)
            // And update/reseed IDs to be sequential starting from 1
            var realFeedbacks = context.CustomerFeedbacks
                .ToList()
                .Where(fb => context.Orders.Any(o => o.CustomerName == fb.CustomerName))
                .OrderBy(fb => fb.CreatedAt)
                .ToList();

            try
            {
                context.Database.ExecuteSqlRaw("DELETE FROM CustomerFeedbacks;");
                context.Database.ExecuteSqlRaw("DBCC CHECKIDENT ('CustomerFeedbacks', RESEED, 0);");
                context.SaveChanges();

                if (realFeedbacks.Any())
                {
                    var sqlBuilder = new System.Text.StringBuilder();
                    sqlBuilder.AppendLine("SET IDENTITY_INSERT CustomerFeedbacks ON;");
                    int newId = 1;
                    foreach (var fb in realFeedbacks)
                    {
                        sqlBuilder.AppendLine($"INSERT INTO CustomerFeedbacks (CustomerFeedbackID, BranchID, CustomerName, Rating, Content, Status, CreatedAt) " +
                                             $"VALUES ({newId}, '{fb.BranchID}', N'{fb.CustomerName.Replace("'", "''")}', {fb.Rating}, N'{fb.Content.Replace("'", "''")}', '{fb.Status}', '{fb.CreatedAt:yyyy-MM-dd HH:mm:ss.fff}');");
                        newId++;
                    }
                    sqlBuilder.AppendLine("SET IDENTITY_INSERT CustomerFeedbacks OFF;");
                    
                    context.Database.ExecuteSqlRaw(sqlBuilder.ToString());
                    
                    // Reseed to the last inserted ID
                    context.Database.ExecuteSqlRaw($"DBCC CHECKIDENT ('CustomerFeedbacks', RESEED, {realFeedbacks.Count});");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[DbSeeder] Error resetting CustomerFeedbacks IDs: {ex.Message}");
            }
        }
    }
}
