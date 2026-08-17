using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StaffPulse.API.Data;
using StaffPulse.API.DTOs;
using StaffPulse.API.Services;

namespace StaffPulse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController(AppDbContext db, IEotmService eotmService) : ControllerBase
{
    [HttpGet("employees")]
    public async Task<IActionResult> GetEmployees()
    {
        var employees = await db.Employees
            .OrderBy(e => e.FirstName)
            .Select(e => new EmployeeDto(e.Id, e.FirstName, e.LastName,
                e.Email, e.Department, e.Role, e.AvatarUrl, e.Birthday, e.AnnualLeaveTotal, 0))
            .ToListAsync();
        return Ok(employees);
    }

    [HttpPatch("employees/{id}/reset-password")]
    public async Task<IActionResult> ResetPassword(int id, [FromBody] string newPassword)
    {
        var employee = await db.Employees.FindAsync(id);
        if (employee == null) return NotFound();

        employee.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        await db.SaveChangesAsync();
        return Ok();
    }

    [HttpPatch("employees/{id}/toggle-active")]
    public async Task<IActionResult> ToggleActive(int id)
    {
        var employee = await db.Employees.FindAsync(id);
        if (employee == null) return NotFound();

        employee.IsActive = !employee.IsActive;
        await db.SaveChangesAsync();
        return Ok(new { employee.IsActive });
    }

    [HttpPost("eotm/declare")]
    public async Task<IActionResult> DeclareEotmWinner(EotmWinnerDto dto)
    {
        try 
        {
            var result = await eotmService.DeclareWinnerAsync(dto);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
