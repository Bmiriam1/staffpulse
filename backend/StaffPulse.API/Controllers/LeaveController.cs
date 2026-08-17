using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StaffPulse.API.DTOs;
using StaffPulse.API.Services;

namespace StaffPulse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LeaveController(ILeaveService leaveService, ICurrentUserService currentUser) : ControllerBase
{
    // Employee: submit a new leave request
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateLeaveRequest dto)
    {
        try 
        {
            var result = await leaveService.CreateAsync(currentUser.EmployeeId, dto);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Employee: my own leave requests
    [HttpGet("my")]
    public async Task<IActionResult> GetMine()
    {
        var result = await leaveService.GetByEmployeeAsync(currentUser.EmployeeId);
        return Ok(result);
    }

    // Manager/Admin: all pending requests
    [HttpGet("pending")]
    [Authorize(Roles = "Manager,Admin")]
    public async Task<IActionResult> GetPending()
    {
        var result = await leaveService.GetPendingAsync();
        return Ok(result);
    }

    // All leave (admin view)
    [HttpGet]
    [Authorize(Roles = "Manager,Admin")]
    public async Task<IActionResult> GetAll()
    {
        var result = await leaveService.GetAllAsync();
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await leaveService.GetByIdAsync(id);
        if (result is null) return NotFound();
        return Ok(result);
    }

    // Manager: approve or reject
    [HttpPatch("{id}/review")]
    [Authorize(Roles = "Manager,Admin")]
    public async Task<IActionResult> Review(int id, [FromBody] ReviewLeaveRequest dto)
    {
        var result = await leaveService.ReviewAsync(id, currentUser.EmployeeId, dto);
        if (result is null) return NotFound();
        return Ok(result);
    }

    // Employee: cancel their own pending leave
    [HttpDelete("{id}")]
    public async Task<IActionResult> Cancel(int id)
    {
        var success = await leaveService.CancelAsync(id, currentUser.EmployeeId);
        if (!success) return BadRequest(new { message = "Cannot cancel this request" });
        return NoContent();
    }
}
