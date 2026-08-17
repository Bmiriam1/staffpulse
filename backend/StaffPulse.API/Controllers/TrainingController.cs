using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StaffPulse.API.DTOs;
using StaffPulse.API.Services;

namespace StaffPulse.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TrainingController(ITrainingService trainingService, ICurrentUserService currentUserService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var modules = await trainingService.GetAllModulesAsync();
        return Ok(modules);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var module = await trainingService.GetModuleByIdAsync(id);
        if (module == null) return NotFound();
        return Ok(module);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromForm] string title, [FromForm] string description, [FromForm] string category, [FromForm] int estimatedMinutes, IFormFile? file)
    {
        string contentUrl = "";
        
        if (file != null)
        {
            var uploads = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(uploads)) Directory.CreateDirectory(uploads);
            
            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            var filePath = Path.Combine(uploads, fileName);
            
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }
            
            contentUrl = $"/uploads/{fileName}";
        }

        var dto = new CreateTrainingModuleRequest(title, description, contentUrl, category, estimatedMinutes);
        var module = await trainingService.CreateModuleAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = module.Id }, module);
    }

    [HttpGet("progress")]
    public async Task<IActionResult> GetMyProgress()
    {
        var progress = await trainingService.GetEmployeeProgressAsync(currentUserService.EmployeeId);
        return Ok(progress);
    }

    [HttpPost("progress")]
    public async Task<IActionResult> UpdateProgress(UpdateTrainingProgressRequest dto)
    {
        var progress = await trainingService.UpdateProgressAsync(currentUserService.EmployeeId, dto);
        return Ok(progress);
    }
}
