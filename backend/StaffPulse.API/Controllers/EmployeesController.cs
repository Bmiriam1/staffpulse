using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StaffPulse.API.Data;
using StaffPulse.API.DTOs;

namespace StaffPulse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmployeesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var employees = await db.Employees
            .Where(e => e.IsActive)
            .OrderBy(e => e.FirstName)
            .Select(e => new EmployeeDto(e.Id, e.FirstName, e.LastName,
                e.Email, e.Department, e.Role, e.AvatarUrl, e.Birthday,
                e.AnnualLeaveTotal, 0))
            .ToListAsync();

        return Ok(employees);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var e = await db.Employees.FindAsync(id);
        if (e is null || !e.IsActive) return NotFound();
        return Ok(new EmployeeDto(e.Id, e.FirstName, e.LastName,
            e.Email, e.Department, e.Role, e.AvatarUrl, e.Birthday,
            e.AnnualLeaveTotal, 0));
    }
}
