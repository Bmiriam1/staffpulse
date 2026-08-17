using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StaffPulse.API.DTOs;
using StaffPulse.API.Services;

namespace StaffPulse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EotmController(IEotmService eotmService, ICurrentUserService currentUser) : ControllerBase
{
    // Nominate a colleague for this month
    [HttpPost("nominate")]
    public async Task<IActionResult> Nominate([FromBody] CreateNominationRequest dto)
    {
        var result = await eotmService.NominateAsync(currentUser.EmployeeId, dto);
        if (result is null) return BadRequest(new { message = "Already nominated this person this month" });
        return Ok(result);
    }

    // Get all nominations for a given month/year
    [HttpGet("nominations")]
    public async Task<IActionResult> GetNominations([FromQuery] int? month, [FromQuery] int? year)
    {
        var m = month ?? DateTime.UtcNow.Month;
        var y = year ?? DateTime.UtcNow.Year;
        var result = await eotmService.GetNominationsAsync(m, y);
        return Ok(result);
    }

    // Admin: declare winner for a month
    [HttpPost("winners")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeclareWinner([FromBody] EotmWinnerDto dto)
    {
        var result = await eotmService.DeclareWinnerAsync(dto);
        return Ok(result);
    }

    // Get all past winners
    [HttpGet("winners")]
    public async Task<IActionResult> GetWinners()
    {
        var result = await eotmService.GetWinnersAsync();
        return Ok(result);
    }

    // Get current month's winner
    [HttpGet("winners/current")]
    public async Task<IActionResult> GetCurrentWinner()
    {
        var result = await eotmService.GetCurrentWinnerAsync();
        return Ok(result);
    }
}
