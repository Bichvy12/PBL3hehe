using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using VNL_FastFood.Server.Authorization;
using VNL_FastFood.Server.Configuration;
using VNL_FastFood.Server.Data;
using VNL_FastFood.Server.Services;

var builder = WebApplication.CreateBuilder(args);

var jwtSection = builder.Configuration.GetSection("Jwt");
builder.Services.Configure<JwtSettings>(jwtSection);
var jwtSettings = jwtSection.Get<JwtSettings>() ?? new JwtSettings();

builder.Services.AddSingleton<PasswordHasherService>();
builder.Services.AddSingleton<JwtTokenService>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Key)),
            RoleClaimType = System.Security.Claims.ClaimTypes.Role,
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy(AuthPolicies.Staff, policy =>
        policy.RequireRole(AppRoles.STAFF, AppRoles.STORE_MANAGER, AppRoles.OPERATIONS_DIRECTOR));
    options.AddPolicy(AuthPolicies.Manager, policy =>
        policy.RequireRole(AppRoles.STORE_MANAGER, AppRoles.OPERATIONS_DIRECTOR));
    options.AddPolicy(AuthPolicies.Director, policy =>
        policy.RequireRole(AppRoles.OPERATIONS_DIRECTOR));
    options.AddPolicy(AuthPolicies.Customer, policy =>
        policy.RequireRole(AppRoles.CUSTOMER));
});

var corsOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:5173"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy.WithOrigins(corsOrigins)
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<DishService>();
builder.Services.AddScoped<EmployeeService>();
builder.Services.AddScoped<ShiftService>();
builder.Services.AddScoped<SupplyService>();
builder.Services.AddScoped<CustomerProfileService>();
builder.Services.AddScoped<DeliveryMenuService>();
builder.Services.AddScoped<PromotionService>();
builder.Services.AddScoped<BranchService>();
builder.Services.AddScoped<DashboardService>();
builder.Services.AddScoped<MasterMenuService>();
builder.Services.AddScoped<OperationsCatalogService>();

builder.AddServiceDefaults();
builder.Services.AddProblemDetails();
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });
builder.Services.AddSwaggerGen();
builder.Services.AddOpenApi();

var app = builder.Build();
app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    app.MapOpenApi();
}

app.MapDefaultEndpoints();
app.UseFileServer();
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    var hasher = scope.ServiceProvider.GetRequiredService<PasswordHasherService>();
    try
    {
        context.Database.Migrate();
        DbSeeder.Seed(context, hasher);
        Console.WriteLine("[Database] Seeded default data successfully.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"[Database Migration/Seeding Error] {ex.Message}");
    }
}

app.Run();
