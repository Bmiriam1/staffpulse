using StaffPulse.API.Models.Leave;

namespace StaffPulse.API.DTOs;

// ─── Auth ───────────────────────────────────────────────
public record LoginRequest(string Email, string Password);
public record LoginResponse(string Token, EmployeeDto Employee);

// ─── Employee ───────────────────────────────────────────
public record EmployeeDto(
    int Id, string FirstName, string LastName,
    string Email, string Department, string Role,
    string? AvatarUrl, DateOnly? Birthday,
    int AnnualLeaveTotal, int AnnualLeaveUsed);

// ─── Leave ──────────────────────────────────────────────
public record LeaveBalanceDto(int Total, int Used, int Remaining);

public record CreateLeaveRequest(
    LeaveType Type,
    DateOnly StartDate,
    DateOnly EndDate,
    string Reason);

public record LeaveRequestDto(
    int Id, EmployeeDto Employee,
    LeaveType Type, DateOnly StartDate, DateOnly EndDate,
    string Reason, string Status, int TotalDays,
    EmployeeDto? ReviewedBy, string? ReviewNote, DateTime? ReviewedAt,
    DateTime CreatedAt);

public record ReviewLeaveRequest(bool Approve, string? Note);

// ─── EOTM ───────────────────────────────────────────────
public record CreateNominationRequest(int NomineeId, string Reason);

public record NominationDto(
    int Id, EmployeeDto Nominee, EmployeeDto Nominator,
    string Reason, int Month, int Year, DateTime CreatedAt);

public record EotmWinnerDto(
    int Id, EmployeeDto Employee,
    int Month, int Year, int VoteCount,
    string? Announcement, DateTime CreatedAt);

// ─── Shoutouts ──────────────────────────────────────────
public record CreateShoutoutRequest(int ToEmployeeId, string Message, string? Tag);

public record ShoutoutDto(
    int Id, EmployeeDto From, EmployeeDto To,
    string Message, string? Tag, int LikeCount, DateTime CreatedAt);

// ─── Dashboard ──────────────────────────────────────────
public record DashboardDto(
    int TotalEmployees,
    int PendingLeaves,
    int OnLeaveToday,
    LeaveBalanceDto MyLeaveBalance,
    EotmWinnerDto? CurrentEotm,
    List<EmployeeDto> UpcomingBirthdays,
    List<ShoutoutDto> RecentShoutouts);

// ─── Training ───────────────────────────────────────────
public record TrainingModuleDto(
    int Id, string Title, string Description,
    string ContentUrl, string Category, int EstimatedMinutes,
    DateTime CreatedAt);

public record TrainingProgressDto(
    int ModuleId, int EmployeeId,
    bool IsCompleted, DateTime? CompletedAt,
    int ProgressPercentage, DateTime LastAccessedAt);

public record CreateTrainingModuleRequest(
    string Title, string Description, string ContentUrl,
    string Category, int EstimatedMinutes);

public record UpdateTrainingProgressRequest(
    int ModuleId, int ProgressPercentage, bool IsCompleted);
