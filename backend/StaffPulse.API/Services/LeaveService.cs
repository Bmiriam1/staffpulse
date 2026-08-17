using Microsoft.EntityFrameworkCore;
using StaffPulse.API.Data;
using StaffPulse.API.DTOs;
using StaffPulse.API.Models.Leave;

namespace StaffPulse.API.Services;

public class LeaveService(AppDbContext db, IEmailService emailService) : ILeaveService
{
    private static LeaveRequestDto ToDto(LeaveRequest l)
    {
        var leaveUsed = l.Employee.LeaveRequests
            .Where(lr => lr.Status == LeaveStatus.Approved && lr.Type == LeaveType.Annual)
            .Sum(lr => lr.TotalDays);

        return new(
            l.Id,
            new EmployeeDto(l.Employee.Id, l.Employee.FirstName, l.Employee.LastName,
                l.Employee.Email, l.Employee.Department, l.Employee.Role, l.Employee.AvatarUrl, l.Employee.Birthday,
                l.Employee.AnnualLeaveTotal, leaveUsed),
            l.Type, l.StartDate, l.EndDate, l.Reason,
            l.Status.ToString(), l.TotalDays,
            l.ReviewedBy is null ? null : new EmployeeDto(l.ReviewedBy.Id, l.ReviewedBy.FirstName, l.ReviewedBy.LastName,
                l.ReviewedBy.Email, l.ReviewedBy.Department, l.ReviewedBy.Role, l.ReviewedBy.AvatarUrl, l.ReviewedBy.Birthday,
                l.ReviewedBy.AnnualLeaveTotal, 0), // Reviewer balance not critical here
            l.ReviewNote, l.ReviewedAt, l.CreatedAt);
    }

    private IQueryable<LeaveRequest> WithIncludes() =>
        db.LeaveRequests.Include(l => l.Employee).ThenInclude(e => e.LeaveRequests).Include(l => l.ReviewedBy);

    public async Task<LeaveRequestDto> CreateAsync(int employeeId, CreateLeaveRequest dto)
    {
        var employee = await db.Employees.Include(e => e.LeaveRequests).FirstAsync(e => e.Id == employeeId);
        
        if (dto.Type == LeaveType.Annual)
        {
            if (dto.EndDate < dto.StartDate)
            {
                throw new InvalidOperationException("End date cannot be before start date.");
            }

            // Check for Overlapping Requests
            var hasOverlap = employee.LeaveRequests.Any(l =>
                l.Status != LeaveStatus.Cancelled && l.Status != LeaveStatus.Rejected &&
                ((dto.StartDate >= l.StartDate && dto.StartDate <= l.EndDate) ||
                 (dto.EndDate >= l.StartDate && dto.EndDate <= l.EndDate) ||
                 (l.StartDate >= dto.StartDate && l.StartDate <= dto.EndDate)));

            if (hasOverlap)
            {
                throw new InvalidOperationException("You already have an approved or pending leave request that overlaps with these dates.");
            }

            // Correct workday calculation logic used here via the model
            var tempLeave = new LeaveRequest { StartDate = dto.StartDate, EndDate = dto.EndDate };
            var requestedDays = tempLeave.TotalDays;
            
            // Count both Approved AND Pending requests against the balance to prevent over-booking
            var bookedDays = employee.LeaveRequests
                .Where(l => (l.Status == LeaveStatus.Approved || l.Status == LeaveStatus.Pending) && l.Type == LeaveType.Annual)
                .Sum(l => l.TotalDays);
            
            Console.WriteLine($"Leave Request Validation for {employee.Email}:");
            Console.WriteLine($"  - Annual Balance: {employee.AnnualLeaveTotal}");
            Console.WriteLine($"  - Already Booked (Approved/Pending): {bookedDays}");
            Console.WriteLine($"  - Requested: {requestedDays}");

            if (bookedDays + requestedDays > employee.AnnualLeaveTotal)
            {
                throw new InvalidOperationException($"Insufficient leave balance. You have {employee.AnnualLeaveTotal - bookedDays} days remaining, but requested {requestedDays} days.");
            }
        }

        var leave = new LeaveRequest
        {
            EmployeeId = employeeId,
            Type = dto.Type,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            Reason = dto.Reason
        };
        db.LeaveRequests.Add(leave);
        await db.SaveChangesAsync();
        return ToDto((await WithIncludes().FirstAsync(l => l.Id == leave.Id)));
    }

    public async Task<List<LeaveRequestDto>> GetByEmployeeAsync(int employeeId) =>
        await WithIncludes()
            .Where(l => l.EmployeeId == employeeId)
            .OrderByDescending(l => l.CreatedAt)
            .Select(l => ToDto(l))
            .ToListAsync();

    public async Task<List<LeaveRequestDto>> GetPendingAsync() =>
        await WithIncludes()
            .Where(l => l.Status == LeaveStatus.Pending)
            .OrderBy(l => l.StartDate)
            .Select(l => ToDto(l))
            .ToListAsync();

    public async Task<List<LeaveRequestDto>> GetAllAsync() =>
        await WithIncludes()
            .OrderByDescending(l => l.CreatedAt)
            .Select(l => ToDto(l))
            .ToListAsync();

    public async Task<LeaveRequestDto?> GetByIdAsync(int id)
    {
        var leave = await WithIncludes().FirstOrDefaultAsync(l => l.Id == id);
        return leave is null ? null : ToDto(leave);
    }

    public async Task<LeaveRequestDto?> ReviewAsync(int id, int reviewerId, ReviewLeaveRequest dto)
    {
        var leave = await db.LeaveRequests.Include(l => l.Employee).ThenInclude(e => e.LeaveRequests).FirstOrDefaultAsync(l => l.Id == id);
        if (leave is null || leave.Status != LeaveStatus.Pending) return null;

        leave.Status = dto.Approve ? LeaveStatus.Approved : LeaveStatus.Rejected;
        leave.ReviewedById = reviewerId;
        leave.ReviewNote = dto.Note;
        leave.ReviewedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();

        // Send Notification Email
        var statusText = leave.Status == LeaveStatus.Approved ? "APPROVED ✅" : "REJECTED ❌";
        var subject = $"Leave Request Update: {statusText}";
        var body = $@"Hello {leave.Employee.FirstName},
Your leave request for {leave.StartDate} to {leave.EndDate} has been {statusText.ToLower()}.
{(string.IsNullOrEmpty(dto.Note) ? "" : $"\nNote from reviewer: {dto.Note}")}

Regards,
StaffPulse HR Team";

        await emailService.SendEmailAsync(leave.Employee.Email, subject, body);

        return await GetByIdAsync(id);
    }

    public async Task<bool> CancelAsync(int id, int employeeId)
    {
        var leave = await db.LeaveRequests.FindAsync(id);
        if (leave is null || leave.EmployeeId != employeeId || leave.Status != LeaveStatus.Pending)
            return false;

        leave.Status = LeaveStatus.Cancelled;
        await db.SaveChangesAsync();
        return true;
    }
}
