using StaffPulse.API.Data;
using StaffPulse.API.Models.Employees;
using StaffPulse.API.Models.Leave;
using StaffPulse.API.Models.Recognition;
using StaffPulse.API.Models.Training;

namespace StaffPulse.API;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        Console.WriteLine("🌱 Seeding database...");
        if (db.Employees.Any()) 
        {
            Console.WriteLine("⚠️ Database already seeded. Skipping.");
            return;
        }

        var employees = new List<Employee>
        {
            new() {
                FirstName = "Admin", LastName = "User", Email = "admin@staffpulse.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Department = "IT", Role = "Admin", Birthday = new DateOnly(1990, 3, 15)
            },
            new() {
                FirstName = "Sarah", LastName = "Johnson", Email = "sarah@staffpulse.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password@123"),
                Department = "Engineering", Role = "Manager", Birthday = new DateOnly(1988, 7, 22)
            },
            new() {
                FirstName = "James", LastName = "Mokoena", Email = "james@staffpulse.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password@123"),
                Department = "Engineering", Role = "Employee", Birthday = new DateOnly(1995, 11, 5)
            },
            new() {
                FirstName = "Thandi", LastName = "Dlamini", Email = "thandi@staffpulse.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password@123"),
                Department = "Marketing", Role = "Employee", Birthday = new DateOnly(1993, 4, 18)
            },
            new() {
                FirstName = "Lebo", LastName = "Sithole", Email = "lebo@staffpulse.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password@123"),
                Department = "Finance", Role = "Employee", Birthday = new DateOnly(1991, 9, 30)
            }
        };

        db.Employees.AddRange(employees);
        await db.SaveChangesAsync();

        // Seed a shoutout
        var shoutouts = new List<Shoutout>
        {
            new() {
                FromEmployeeId = employees[1].Id,
                ToEmployeeId = employees[2].Id,
                Message = "James went above and beyond this sprint — shipped 3 features and helped the whole team unblock their PRs. Absolute legend!",
                Tag = "Above & Beyond",
                LikeCount = 4
            },
            new() {
                FromEmployeeId = employees[3].Id,
                ToEmployeeId = employees[1].Id,
                Message = "Thanks for the quick response on the marketing campaign review!",
                Tag = "Teamwork",
                LikeCount = 2
            }
        };
        db.Shoutouts.AddRange(shoutouts);

        // Seed some leave requests
        var leaveRequests = new List<LeaveRequest>
        {
            new() {
                EmployeeId = employees[2].Id,
                Type = LeaveType.Annual,
                StartDate = DateOnly.FromDateTime(DateTime.Today.AddDays(7)),
                EndDate = DateOnly.FromDateTime(DateTime.Today.AddDays(14)),
                Reason = "Family vacation to Cape Town",
                Status = LeaveStatus.Pending
            },
            new() {
                EmployeeId = employees[3].Id,
                Type = LeaveType.Sick,
                StartDate = DateOnly.FromDateTime(DateTime.Today.AddDays(-2)),
                EndDate = DateOnly.FromDateTime(DateTime.Today.AddDays(-1)),
                Reason = "Flu",
                Status = LeaveStatus.Approved,
                ReviewedById = employees[1].Id,
                ReviewedAt = DateTime.UtcNow.AddDays(-1),
                ReviewNote = "Get well soon!"
            }
        };
        db.LeaveRequests.AddRange(leaveRequests);

        // Seed some training modules
        var trainingModules = new List<TrainingModule>
        {
            new() {
                Title = "Welcome to StaffPulse",
                Description = "Everything you need to know about our internal HR tool.",
                Category = "Onboarding",
                ContentUrl = "https://example.com/onboarding.pdf",
                EstimatedMinutes = 15
            },
            new() {
                Title = "Cybersecurity Awareness 2024",
                Description = "Stay safe online and protect company data.",
                Category = "Compliance",
                ContentUrl = "https://example.com/cybersec.mp4",
                EstimatedMinutes = 45
            },
            new() {
                Title = "Effective Remote Communication",
                Description = "Best practices for working in a distributed team.",
                Category = "Soft Skills",
                ContentUrl = "https://example.com/remote-comm.pdf",
                EstimatedMinutes = 30
            }
        };
        db.TrainingModules.AddRange(trainingModules);

        await db.SaveChangesAsync();

        // Seed some training progress for James
        var trainingProgress = new List<TrainingProgress>
        {
            new() {
                EmployeeId = employees[2].Id,
                TrainingModuleId = trainingModules[0].Id,
                IsCompleted = true,
                CompletedAt = DateTime.UtcNow.AddDays(-5),
                ProgressPercentage = 100,
                LastAccessedAt = DateTime.UtcNow.AddDays(-5)
            },
            new() {
                EmployeeId = employees[2].Id,
                TrainingModuleId = trainingModules[1].Id,
                IsCompleted = false,
                ProgressPercentage = 45,
                LastAccessedAt = DateTime.UtcNow.AddDays(-1)
            }
        };
        db.TrainingProgress.AddRange(trainingProgress);

        await db.SaveChangesAsync();

        Console.WriteLine("✅ Database seeded with demo data (In-Memory).");
        Console.WriteLine("   Login: admin@staffpulse.com / Admin@123");
    }
}
