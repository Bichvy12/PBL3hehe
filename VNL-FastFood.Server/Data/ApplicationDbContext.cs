using Microsoft.EntityFrameworkCore;
using VNL_FastFood.Server.Models;

namespace VNL_FastFood.Server.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options) { }

        public DbSet<Dish> Dishes { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Account> Accounts { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Store> Stores { get; set; }
        
        public DbSet<Customer> Customers { get; set; }
        public DbSet<CustomerAddress> CustomerAddresses { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<Shift> Shifts { get; set; }
        public DbSet<Branch> Branches { get; set; }
        public DbSet<Promotion> Promotions { get; set; }
        public DbSet<Ingredient> Ingredients { get; set; }
        public DbSet<ImportRequest> ImportRequests { get; set; }
        public DbSet<TransferRequest> TransferRequests { get; set; }
        public DbSet<MasterMenuItem> MasterMenuItems { get; set; }
        public DbSet<Supplier> Suppliers { get; set; }
        public DbSet<BomLine> BomLines { get; set; }
        public DbSet<ChainCombo> ChainCombos { get; set; }
        public DbSet<ChainComboLine> ChainComboLines { get; set; }
        public DbSet<OpsRolePolicy> OpsRolePolicies { get; set; }
        public DbSet<OpsPricingPolicy> OpsPricingPolicies { get; set; }
        public DbSet<OpsProcessPolicy> OpsProcessPolicies { get; set; }
        public DbSet<BranchInventory> BranchInventories { get; set; }
        public DbSet<CustomerFeedback> CustomerFeedbacks { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Account>(entity =>
            {
                entity.HasKey(a => a.Username);

                entity.HasOne<User>()
                      .WithMany()
                      .HasForeignKey(a => a.UserPhone)
                      .HasPrincipalKey(u => u.PhoneNumber)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.PhoneNumber);

                entity.HasOne<Role>()
                      .WithMany()
                      .HasForeignKey(u => u.RoleID)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne<Store>()
                      .WithMany()
                      .HasForeignKey(u => u.StoreID)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<Dish>(entity =>
            {
                entity.HasOne<Category>()
                      .WithMany()
                      .HasForeignKey(d => d.CategoryID)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.Property(d => d.Price)
                      .HasColumnType("decimal(18,2)");
            });

            modelBuilder.Entity<Store>(entity =>
            {
                entity.HasKey(s => s.StoreID);
            });
            modelBuilder.Entity<Order>(entity =>
            {
                entity.Property(o => o.Subtotal).HasColumnType("decimal(18,2)");
                entity.Property(o => o.ShippingFee).HasColumnType("decimal(18,2)");
                entity.Property(o => o.VatAmount).HasColumnType("decimal(18,2)");
                entity.Property(o => o.PromotionDiscount).HasColumnType("decimal(18,2)");
                entity.Property(o => o.LoyaltyDiscount).HasColumnType("decimal(18,2)");
                entity.Property(o => o.Total).HasColumnType("decimal(18,2)");
            });

            modelBuilder.Entity<OrderItem>(entity =>
            {
                entity.Property(oi => oi.UnitPrice).HasColumnType("decimal(18,2)");
                entity.Property(oi => oi.LineTotal).HasColumnType("decimal(18,2)");
            });

            modelBuilder.Entity<Ingredient>(entity =>
            {
                entity.HasOne(i => i.SupplierNav)
                    .WithMany()
                    .HasForeignKey(i => i.SupplierID)
                    .OnDelete(DeleteBehavior.SetNull);
            });

            modelBuilder.Entity<BomLine>(entity =>
            {
                entity.HasIndex(b => new { b.MasterMenuItemID, b.IngredientID }).IsUnique();
            });

            modelBuilder.Entity<ChainComboLine>(entity =>
            {
                entity.HasOne(l => l.Combo)
                    .WithMany(c => c.Lines)
                    .HasForeignKey(l => l.ChainComboID)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<BranchInventory>(entity =>
            {
                entity.HasIndex(bi => new { bi.BranchID, bi.IngredientID }).IsUnique();
            });

            modelBuilder.Entity<Promotion>(entity =>
            {
                entity.HasIndex(p => p.Code).IsUnique();
                entity.Property(p => p.ApplicableChannel).HasDefaultValue("all");
            });
        }
    }
}
