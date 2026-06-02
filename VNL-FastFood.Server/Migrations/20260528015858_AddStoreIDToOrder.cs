using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VNL_FastFood.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddStoreIDToOrder : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "StoreID",
                table: "Orders",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StoreID",
                table: "Orders");
        }
    }
}
