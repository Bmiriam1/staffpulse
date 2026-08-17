using StaffPulse.API.Models.Leave;

namespace StaffPulse.API.Models.Employees;

public class Employee
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Role { get; set; } = "Employee"; // Employee | Manager | Admin
    public string? AvatarUrl { get; set; }
    public DateOnly? Birthday { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;
    public int AnnualLeaveTotal { get; set; } = 20;

    public ICollection<LeaveRequest> LeaveRequests { get; set; } = new List<LeaveRequest>();

    public string FullName => $"{FirstName} {LastName}";
}
