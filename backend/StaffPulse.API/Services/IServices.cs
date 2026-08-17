using StaffPulse.API.DTOs;

namespace StaffPulse.API.Services;

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request);
}

public interface ICurrentUserService
{
    int EmployeeId { get; }
    string Role { get; }
}

public interface ILeaveService
{
    Task<LeaveRequestDto> CreateAsync(int employeeId, CreateLeaveRequest dto);
    Task<List<LeaveRequestDto>> GetByEmployeeAsync(int employeeId);
    Task<List<LeaveRequestDto>> GetPendingAsync();
    Task<List<LeaveRequestDto>> GetAllAsync();
    Task<LeaveRequestDto?> GetByIdAsync(int id);
    Task<LeaveRequestDto?> ReviewAsync(int id, int reviewerId, ReviewLeaveRequest dto);
    Task<bool> CancelAsync(int id, int employeeId);
}

public interface IEotmService
{
    Task<NominationDto?> NominateAsync(int nominatorId, CreateNominationRequest dto);
    Task<List<NominationDto>> GetNominationsAsync(int month, int year);
    Task<EotmWinnerDto> DeclareWinnerAsync(EotmWinnerDto dto);
    Task<List<EotmWinnerDto>> GetWinnersAsync();
    Task<EotmWinnerDto?> GetCurrentWinnerAsync();
}

public interface IRecognitionService
{
    Task<ShoutoutDto> CreateShoutoutAsync(int fromId, CreateShoutoutRequest dto);
    Task<List<ShoutoutDto>> GetFeedAsync(int page, int pageSize);
    Task<bool> LikeAsync(int shoutoutId, int employeeId);
}

public interface IDashboardService
{
    Task<DashboardDto> GetDashboardAsync();
}

public interface ITrainingService
{
    Task<List<TrainingModuleDto>> GetAllModulesAsync();
    Task<TrainingModuleDto?> GetModuleByIdAsync(int id);
    Task<TrainingModuleDto> CreateModuleAsync(CreateTrainingModuleRequest dto);
    Task<TrainingProgressDto> UpdateProgressAsync(int employeeId, UpdateTrainingProgressRequest dto);
    Task<List<TrainingProgressDto>> GetEmployeeProgressAsync(int employeeId);
}

public interface IEmailService
{
    Task SendEmailAsync(string to, string subject, string body);
}
