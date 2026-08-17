using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StaffPulse.API.DTOs;
using StaffPulse.API.Services;

namespace StaffPulse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RecognitionController(IRecognitionService recognitionService, ICurrentUserService currentUser) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> PostShoutout([FromBody] CreateShoutoutRequest dto)
    {
        var result = await recognitionService.CreateShoutoutAsync(currentUser.EmployeeId, dto);
        return Ok(result);
    }

    [HttpGet]
    public async Task<IActionResult> GetFeed([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await recognitionService.GetFeedAsync(page, pageSize);
        return Ok(result);
    }

    [HttpPost("{id}/like")]
    public async Task<IActionResult> Like(int id)
    {
        var result = await recognitionService.LikeAsync(id, currentUser.EmployeeId);
        if (!result) return NotFound();
        return Ok(new { liked = true });
    }
}
