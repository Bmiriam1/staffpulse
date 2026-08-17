using System.Security.Claims;

namespace StaffPulse.API.Services;

public class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    public int EmployeeId =>
        int.Parse(httpContextAccessor.HttpContext!.User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    public string Role =>
        httpContextAccessor.HttpContext!.User.FindFirstValue(ClaimTypes.Role) ?? "Employee";
}
