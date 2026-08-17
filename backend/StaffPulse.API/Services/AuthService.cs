using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using StaffPulse.API.Data;
using StaffPulse.API.DTOs;

namespace StaffPulse.API.Services;

public class AuthService(AppDbContext db, IConfiguration config) : IAuthService
{
    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        Console.WriteLine($"Login attempt for: {request.Email}");
        var employee = await db.Employees
            .FirstOrDefaultAsync(e => e.Email == request.Email && e.IsActive);

        if (employee is null) 
        {
            Console.WriteLine($"Employee not found or not active: {request.Email}");
            return null;
        }

        if (!BCrypt.Net.BCrypt.Verify(request.Password, employee.PasswordHash)) 
        {
            Console.WriteLine($"Password verification failed for: {request.Email}");
            return null;
        }

        Console.WriteLine($"Login successful for: {request.Email}");
        var token = GenerateToken(employee.Id, employee.Email, employee.Role);

        // Fetch requests and calculate in-memory to avoid In-Memory provider query limitations
        var approvedLeaves = await db.LeaveRequests
            .Where(l => l.EmployeeId == employee.Id && 
                        l.Status == Models.Leave.LeaveStatus.Approved && 
                        l.Type == Models.Leave.LeaveType.Annual)
            .ToListAsync();

        var leaveUsed = approvedLeaves.Sum(l => l.TotalDays);

        var dto = new EmployeeDto(employee.Id, employee.FirstName, employee.LastName,
            employee.Email, employee.Department, employee.Role, employee.AvatarUrl, employee.Birthday,
            employee.AnnualLeaveTotal, leaveUsed);

        return new LoginResponse(token, dto);
    }

    private string GenerateToken(int id, string email, string role)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, id.ToString()),
            new Claim(ClaimTypes.Email, email),
            new Claim(ClaimTypes.Role, role)
        };

        var token = new JwtSecurityToken(
            issuer: config["Jwt:Issuer"],
            audience: config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
