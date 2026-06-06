using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VNL_FastFood.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddImagePathToChainCombo : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ImagePath",
                table: "ChainCombos",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ImagePath",
                table: "ChainCombos");
        }
    }
}
