using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StaffPulse.API.DTOs;
using StaffPulse.API.Services;

namespace StaffPulse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(IAuthService authService) : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        try 
        {
            var result = await authService.LoginAsync(request);
            if (result is null) return Unauthorized(new { message = "Invalid credentials" });
            return Ok(result);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ LOGIN ERROR: {ex.Message}");
            Console.WriteLine(ex.StackTrace);
            return StatusCode(500, new { message = "Internal server error during login", detail = ex.Message });
        }
    }

    [HttpGet("test-users")]
    public async Task<IActionResult> TestUsers([FromServices] StaffPulse.API.Data.AppDbContext db)
    {
        var users = await db.Employees.Select(e => new { e.Email, e.Role }).ToListAsync();
        return Ok(users);
    }
}
