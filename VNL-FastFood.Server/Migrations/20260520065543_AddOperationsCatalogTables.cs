using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VNL_FastFood.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddOperationsCatalogTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Suppliers",
                columns: table => new
                {
                    SupplierID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Code = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Phone = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Address = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Rating = table.Column<decimal>(type: "decimal(3,1)", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    LeadTimeDays = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Suppliers", x => x.SupplierID);
                });

            migrationBuilder.AddColumn<int>(
                name: "SupplierID",
                table: "Ingredients",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "BomLines",
                columns: table => new
                {
                    BomLineID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    MasterMenuItemID = table.Column<int>(type: "int", nullable: false),
                    IngredientID = table.Column<int>(type: "int", nullable: false),
                    ProductName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    IngredientName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Quantity = table.Column<decimal>(type: "decimal(18,4)", nullable: false),
                    Unit = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    WastageRate = table.Column<decimal>(type: "decimal(7,2)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BomLines", x => x.BomLineID);
                });

            migrationBuilder.CreateTable(
                name: "ChainCombos",
                columns: table => new
                {
                    ChainComboID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    ComboPrice = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChainCombos", x => x.ChainComboID);
                });

            migrationBuilder.CreateTable(
                name: "ChainComboLines",
                columns: table => new
                {
                    ChainComboLineID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ChainComboID = table.Column<int>(type: "int", nullable: false),
                    MasterMenuItemID = table.Column<int>(type: "int", nullable: false),
                    SortOrder = table.Column<int>(type: "int", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChainComboLines", x => x.ChainComboLineID);
                    table.ForeignKey(
                        name: "FK_ChainComboLines_ChainCombos_ChainComboID",
                        column: x => x.ChainComboID,
                        principalTable: "ChainCombos",
                        principalColumn: "ChainComboID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "OpsPricingPolicies",
                columns: table => new
                {
                    PricingPolicyID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    TaxRate = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    ServiceFeeRate = table.Column<decimal>(type: "decimal(5,2)", nullable: false),
                    EffectiveFrom = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OpsPricingPolicies", x => x.PricingPolicyID);
                });

            migrationBuilder.CreateTable(
                name: "OpsProcessPolicies",
                columns: table => new
                {
                    ProcessPolicyID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Code = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    Version = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OpsProcessPolicies", x => x.ProcessPolicyID);
                });

            migrationBuilder.CreateTable(
                name: "OpsRolePolicies",
                columns: table => new
                {
                    RolePolicyID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PolicyKey = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: true),
                    RoleName = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    PermissionsJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OpsRolePolicies", x => x.RolePolicyID);
                });

            migrationBuilder.CreateIndex(
                name: "IX_BomLines_MasterMenuItemID_IngredientID",
                table: "BomLines",
                columns: new[] { "MasterMenuItemID", "IngredientID" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ChainComboLines_ChainComboID",
                table: "ChainComboLines",
                column: "ChainComboID");

            migrationBuilder.CreateIndex(
                name: "IX_Ingredients_SupplierID",
                table: "Ingredients",
                column: "SupplierID");

            migrationBuilder.AddForeignKey(
                name: "FK_Ingredients_Suppliers_SupplierID",
                table: "Ingredients",
                column: "SupplierID",
                principalTable: "Suppliers",
                principalColumn: "SupplierID",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.InsertData(
                table: "OpsRolePolicies",
                columns: new[] { "PolicyKey", "RoleName", "Description", "PermissionsJson", "Status" },
                values: new object[,]
                {
                    { "role-staff", "Nhân viên POS", "Bán hàng tại quầy, xử lý đơn online, mở/đóng ca.", "[\"POS_SELL\",\"ONLINE_ORDER_PROCESS\",\"SHIFT_MANAGE\"]", "active" },
                    { "role-store-manager", "Quản lý chi nhánh", "Quản lý nhân sự, đơn hàng, tồn kho trong phạm vi chi nhánh.", "[\"BRANCH_EMPLOYEE_MANAGE\",\"BRANCH_ORDER_VIEW\",\"BRANCH_MENU_CONFIG\",\"BRANCH_INVENTORY_REQUEST\"]", "active" },
                    { "role-operations", "Giám đốc vận hành", "Quản lý toàn chuỗi, dữ liệu master và chính sách vận hành.", "[\"CHAIN_BRANCH_MANAGE\",\"MASTER_MENU_MANAGE\",\"SUPPLY_APPROVE\",\"STRATEGIC_REPORT_VIEW\",\"ACCESS_POLICY_MANAGE\"]", "active" },
                });

            migrationBuilder.InsertData(
                table: "OpsPricingPolicies",
                columns: new[] { "Name", "TaxRate", "ServiceFeeRate", "EffectiveFrom", "Status" },
                values: new object[,]
                {
                    { "Chính sách thuế VAT tiêu chuẩn", 8m, 2m, new DateTime(2026, 1, 1), "active" },
                    { "Phí dịch vụ combo cao điểm", 8m, 3m, new DateTime(2026, 4, 1), "active" },
                    { "Chính sách thử nghiệm khu vực mới", 8m, 1.5m, new DateTime(2026, 5, 1), "inactive" },
                });

            migrationBuilder.InsertData(
                table: "OpsProcessPolicies",
                columns: new[] { "Code", "Name", "Description", "Version", "Status", "UpdatedAt" },
                values: new object[,]
                {
                    { "SOP-ORDER-01", "Quy trình xử lý đơn online", "Chuẩn hóa tiếp nhận, xác nhận, chuẩn bị và bàn giao đơn online.", "v2.3", "active", new DateTime(2026, 4, 10, 9, 0, 0) },
                    { "SOP-SUPPLY-02", "Quy trình yêu cầu nhập hàng", "Quy định luồng gửi yêu cầu, phê duyệt và điều phối nguyên liệu.", "v1.8", "active", new DateTime(2026, 4, 12, 15, 30, 0) },
                    { "SOP-MENU-03", "Quy trình đồng bộ master menu", "Checklist trước khi đẩy thay đổi menu xuống toàn bộ chi nhánh.", "v1.1", "draft", new DateTime(2026, 4, 20, 11, 0, 0) },
                    { "SOP-QUALITY-04", "Quy trình kiểm soát chất lượng món", "Tiêu chuẩn đóng gói, nhiệt độ món và thời gian phục vụ.", "v1.0", "archived", new DateTime(2026, 3, 5, 10, 45, 0) },
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Ingredients_Suppliers_SupplierID",
                table: "Ingredients");

            migrationBuilder.DropTable(
                name: "BomLines");

            migrationBuilder.DropTable(
                name: "ChainComboLines");

            migrationBuilder.DropTable(
                name: "ChainCombos");

            migrationBuilder.DropTable(
                name: "OpsPricingPolicies");

            migrationBuilder.DropTable(
                name: "OpsProcessPolicies");

            migrationBuilder.DropTable(
                name: "OpsRolePolicies");

            migrationBuilder.DropIndex(
                name: "IX_Ingredients_SupplierID",
                table: "Ingredients");

            migrationBuilder.DropColumn(
                name: "SupplierID",
                table: "Ingredients");

            migrationBuilder.DropTable(
                name: "Suppliers");
        }
    }
}
