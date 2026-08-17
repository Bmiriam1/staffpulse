using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using StaffPulse.API.Data;
using StaffPulse.API.DTOs;
using StaffPulse.API.Hubs;
using StaffPulse.API.Models.Recognition;
using StaffPulse.API.Models.Training;

namespace StaffPulse.API.Services;

// ─── EOTM ──────────────────────────────────────────────────────────────────
public class EotmService(AppDbContext db) : IEotmService
{
    private static EmployeeDto EmpDto(Models.Employees.Employee e) =>
        new(e.Id, e.FirstName, e.LastName, e.Email, e.Department, e.Role, e.AvatarUrl, e.Birthday, e.AnnualLeaveTotal, 0);

    public async Task<NominationDto?> NominateAsync(int nominatorId, CreateNominationRequest dto)
    {
        var now = DateTime.UtcNow;
        var alreadyNominated = await db.EotmNominations.AnyAsync(n =>
            n.NominatorId == nominatorId &&
            n.NomineeId == dto.NomineeId &&
            n.Month == now.Month && n.Year == now.Year);

        if (alreadyNominated) return null;

        var nomination = new EotmNomination
        {
            NomineeId = dto.NomineeId,
            NominatorId = nominatorId,
            Reason = dto.Reason,
            Month = now.Month,
            Year = now.Year
        };
        db.EotmNominations.Add(nomination);
        await db.SaveChangesAsync();

        var full = await db.EotmNominations
            .Include(n => n.Nominee).Include(n => n.Nominator)
            .FirstAsync(n => n.Id == nomination.Id);

        return new NominationDto(full.Id, EmpDto(full.Nominee), EmpDto(full.Nominator),
            full.Reason, full.Month, full.Year, full.CreatedAt);
    }

    public async Task<List<NominationDto>> GetNominationsAsync(int month, int year) =>
        await db.EotmNominations
            .Include(n => n.Nominee).Include(n => n.Nominator)
            .Where(n => n.Month == month && n.Year == year)
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => new NominationDto(n.Id, EmpDto(n.Nominee), EmpDto(n.Nominator),
                n.Reason, n.Month, n.Year, n.CreatedAt))
            .ToListAsync();

    public async Task<EotmWinnerDto> DeclareWinnerAsync(EotmWinnerDto dto)
    {
        var alreadyExists = await db.EotmWinners
            .AnyAsync(w => w.Month == dto.Month && w.Year == dto.Year);
        
        if (alreadyExists)
        {
            throw new InvalidOperationException($"A winner has already been declared for {dto.Month}/{dto.Year}.");
        }

        var winner = new EotmWinner
        {
            EmployeeId = dto.Employee.Id,
            Month = dto.Month, Year = dto.Year,
            VoteCount = dto.VoteCount,
            Announcement = dto.Announcement
        };
        db.EotmWinners.Add(winner);
        await db.SaveChangesAsync();
        return dto with { Id = winner.Id, CreatedAt = winner.CreatedAt };
    }

    public async Task<List<EotmWinnerDto>> GetWinnersAsync() =>
        await db.EotmWinners.Include(w => w.Employee)
            .OrderByDescending(w => w.Year).ThenByDescending(w => w.Month)
            .Select(w => new EotmWinnerDto(w.Id, EmpDto(w.Employee),
                w.Month, w.Year, w.VoteCount, w.Announcement, w.CreatedAt))
            .ToListAsync();

    public async Task<EotmWinnerDto?> GetCurrentWinnerAsync()
    {
        var now = DateTime.UtcNow;
        var w = await db.EotmWinners.Include(w => w.Employee)
            .FirstOrDefaultAsync(w => w.Month == now.Month && w.Year == now.Year);
        return w is null ? null : new EotmWinnerDto(w.Id, EmpDto(w.Employee),
            w.Month, w.Year, w.VoteCount, w.Announcement, w.CreatedAt);
    }
}

// ─── Recognition (Shoutouts) ───────────────────────────────────────────────
public class RecognitionService(AppDbContext db, IHubContext<RecognitionHub> hub) : IRecognitionService
{
    private static EmployeeDto EmpDto(Models.Employees.Employee e) =>
        new(e.Id, e.FirstName, e.LastName, e.Email, e.Department, e.Role, e.AvatarUrl, e.Birthday, e.AnnualLeaveTotal, 0);

    public async Task<ShoutoutDto> CreateShoutoutAsync(int fromId, CreateShoutoutRequest dto)
    {
        var shoutout = new Shoutout
        {
            FromEmployeeId = fromId,
            ToEmployeeId = dto.ToEmployeeId,
            Message = dto.Message,
            Tag = dto.Tag
        };
        db.Shoutouts.Add(shoutout);
        await db.SaveChangesAsync();

        var full = await db.Shoutouts
            .Include(s => s.FromEmployee).Include(s => s.ToEmployee)
            .FirstAsync(s => s.Id == shoutout.Id);

        var result = new ShoutoutDto(full.Id, EmpDto(full.FromEmployee), EmpDto(full.ToEmployee),
            full.Message, full.Tag, full.LikeCount, full.CreatedAt);

        // Broadcast to all connected clients via SignalR
        await hub.Clients.All.SendAsync("NewShoutout", result);

        return result;
    }

    public async Task<List<ShoutoutDto>> GetFeedAsync(int page, int pageSize) =>
        await db.Shoutouts
            .Include(s => s.FromEmployee).Include(s => s.ToEmployee)
            .OrderByDescending(s => s.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(s => new ShoutoutDto(s.Id, EmpDto(s.FromEmployee), EmpDto(s.ToEmployee),
                s.Message, s.Tag, s.LikeCount, s.CreatedAt))
            .ToListAsync();

    public async Task<bool> LikeAsync(int shoutoutId, int employeeId)
    {
        var shoutout = await db.Shoutouts.FindAsync(shoutoutId);
        if (shoutout is null) return false;

        var alreadyLiked = await db.ShoutoutLikes.AnyAsync(l => l.ShoutoutId == shoutoutId && l.EmployeeId == employeeId);
        if (alreadyLiked) return true; // Already liked, just return success

        db.ShoutoutLikes.Add(new ShoutoutLike { ShoutoutId = shoutoutId, EmployeeId = employeeId });
        shoutout.LikeCount++;
        await db.SaveChangesAsync();
        return true;
    }
}

// ─── Dashboard ─────────────────────────────────────────────────────────────
public class DashboardService(AppDbContext db, ICurrentUserService currentUserService, IEotmService eotmService, IRecognitionService recognitionService) : IDashboardService
{
    private static EmployeeDto EmpDto(Models.Employees.Employee e) =>
        new(e.Id, e.FirstName, e.LastName, e.Email, e.Department, e.Role, e.AvatarUrl, e.Birthday, e.AnnualLeaveTotal, 0);

    public async Task<DashboardDto> GetDashboardAsync()
    {
        var employeeId = currentUserService.EmployeeId;
        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        var totalEmployees = await db.Employees.CountAsync(e => e.IsActive);
        var pendingLeaves = await db.LeaveRequests.CountAsync(l => l.Status == Models.Leave.LeaveStatus.Pending);
        var onLeaveToday = await db.LeaveRequests.CountAsync(l =>
            l.Status == Models.Leave.LeaveStatus.Approved &&
            l.StartDate <= today && l.EndDate >= today);

        // Leave Balance
        var employee = await db.Employees.FirstAsync(e => e.Id == employeeId);
        var approvedLeaves = await db.LeaveRequests
            .Where(l => l.EmployeeId == employeeId && l.Status == Models.Leave.LeaveStatus.Approved && l.Type == Models.Leave.LeaveType.Annual)
            .ToListAsync();
        
        var usedDays = approvedLeaves.Sum(l => l.TotalDays);
        
        var leaveBalance = new LeaveBalanceDto(employee.AnnualLeaveTotal, usedDays, employee.AnnualLeaveTotal - usedDays);

        var currentEotm = await eotmService.GetCurrentWinnerAsync();
        var recentShoutouts = await recognitionService.GetFeedAsync(1, 5);

        // Upcoming birthdays (next 30 days)
        var upcomingBirthdays = await db.Employees
            .Where(e => e.IsActive && e.Birthday.HasValue)
            .ToListAsync();

        var filtered = upcomingBirthdays
            .Where(e => {
                var bd = e.Birthday!.Value;
                var thisYear = new DateOnly(today.Year, bd.Month, bd.Day);
                var diff = (thisYear.DayNumber - today.DayNumber);
                if (diff < 0) diff += 365;
                return diff <= 30;
            })
            .OrderBy(e => {
                var bd = e.Birthday!.Value;
                var d = new DateOnly(today.Year, bd.Month, bd.Day);
                var diff = d.DayNumber - today.DayNumber;
                return diff < 0 ? diff + 365 : diff;
            })
            .Take(5)
            .Select(e => EmpDto(e))
            .ToList();

        return new DashboardDto(totalEmployees, pendingLeaves, onLeaveToday,
            leaveBalance, currentEotm, filtered, recentShoutouts);
    }
}

// ─── Training ──────────────────────────────────────────────────────────────
public class TrainingService(AppDbContext db) : ITrainingService
{
    public async Task<List<TrainingModuleDto>> GetAllModulesAsync() =>
        await db.TrainingModules
            .OrderByDescending(m => m.CreatedAt)
            .Select(m => new TrainingModuleDto(
                m.Id, m.Title, m.Description, m.ContentUrl, m.Category, m.EstimatedMinutes, m.CreatedAt))
            .ToListAsync();

    public async Task<TrainingModuleDto?> GetModuleByIdAsync(int id)
    {
        var m = await db.TrainingModules.FindAsync(id);
        return m is null ? null : new TrainingModuleDto(
            m.Id, m.Title, m.Description, m.ContentUrl, m.Category, m.EstimatedMinutes, m.CreatedAt);
    }

    public async Task<TrainingModuleDto> CreateModuleAsync(CreateTrainingModuleRequest dto)
    {
        var module = new TrainingModule
        {
            Title = dto.Title,
            Description = dto.Description,
            ContentUrl = dto.ContentUrl,
            Category = dto.Category,
            EstimatedMinutes = dto.EstimatedMinutes
        };
        db.TrainingModules.Add(module);
        await db.SaveChangesAsync();
        return new TrainingModuleDto(
            module.Id, module.Title, module.Description, module.ContentUrl,
            module.Category, module.EstimatedMinutes, module.CreatedAt);
    }

    public async Task<TrainingProgressDto> UpdateProgressAsync(int employeeId, UpdateTrainingProgressRequest dto)
    {
        var progress = await db.TrainingProgress
            .FirstOrDefaultAsync(p => p.EmployeeId == employeeId && p.TrainingModuleId == dto.ModuleId);

        if (progress == null)
        {
            progress = new TrainingProgress
            {
                EmployeeId = employeeId,
                TrainingModuleId = dto.ModuleId,
                ProgressPercentage = dto.ProgressPercentage,
                IsCompleted = dto.IsCompleted,
                CompletedAt = dto.IsCompleted ? DateTime.UtcNow : null,
                LastAccessedAt = DateTime.UtcNow
            };
            db.TrainingProgress.Add(progress);
        }
        else
        {
            progress.ProgressPercentage = Math.Max(progress.ProgressPercentage, dto.ProgressPercentage);
            if (dto.IsCompleted && !progress.IsCompleted)
            {
                progress.IsCompleted = true;
                progress.CompletedAt = DateTime.UtcNow;
            }
            progress.LastAccessedAt = DateTime.UtcNow;
        }

        await db.SaveChangesAsync();
        return new TrainingProgressDto(
            progress.TrainingModuleId, progress.EmployeeId,
            progress.IsCompleted, progress.CompletedAt,
            progress.ProgressPercentage, progress.LastAccessedAt);
    }

    public async Task<List<TrainingProgressDto>> GetEmployeeProgressAsync(int employeeId) =>
        await db.TrainingProgress
            .Where(p => p.EmployeeId == employeeId)
            .Select(p => new TrainingProgressDto(
                p.TrainingModuleId, p.EmployeeId,
                p.IsCompleted, p.CompletedAt,
                p.ProgressPercentage, p.LastAccessedAt))
            .ToListAsync();
}

// ─── Email ─────────────────────────────────────────────────────────────────
public class EmailService : IEmailService
{
    public Task SendEmailAsync(string to, string subject, string body)
    {
        // Mock email sending
        Console.WriteLine("--------------------------------------------------");
        Console.WriteLine($"📧 EMAIL SENT TO: {to}");
        Console.WriteLine($"📝 SUBJECT: {subject}");
        Console.WriteLine($"📄 BODY: {body}");
        Console.WriteLine("--------------------------------------------------");
        return Task.CompletedTask;
    }
}
