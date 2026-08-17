using StaffPulse.API.Models.Employees;

namespace StaffPulse.API.Models.Training;

public class TrainingModule
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ContentUrl { get; set; } = string.Empty; // URL to PDF/Video/etc.
    public string Category { get; set; } = "General"; // e.g., Compliance, Technical, Soft Skills
    public int EstimatedMinutes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public ICollection<TrainingProgress> ProgressRecords { get; set; } = new List<TrainingProgress>();
}

public class TrainingProgress
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;
    
    public int TrainingModuleId { get; set; }
    public TrainingModule TrainingModule { get; set; } = null!;
    
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
    public int ProgressPercentage { get; set; } // 0-100
    public DateTime LastAccessedAt { get; set; } = DateTime.UtcNow;
}
