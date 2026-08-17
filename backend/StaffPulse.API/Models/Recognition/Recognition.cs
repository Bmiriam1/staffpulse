using StaffPulse.API.Models.Employees;

namespace StaffPulse.API.Models.Recognition;

public class EotmNomination
{
    public int Id { get; set; }
    public int NomineeId { get; set; }
    public Employee Nominee { get; set; } = null!;
    public int NominatorId { get; set; }
    public Employee Nominator { get; set; } = null!;
    public string Reason { get; set; } = string.Empty;
    public int Month { get; set; }
    public int Year { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class EotmWinner
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;
    public int Month { get; set; }
    public int Year { get; set; }
    public int VoteCount { get; set; }
    public string? Announcement { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Shoutout
{
    public int Id { get; set; }
    public int FromEmployeeId { get; set; }
    public Employee FromEmployee { get; set; } = null!;
    public int ToEmployeeId { get; set; }
    public Employee ToEmployee { get; set; } = null!;
    public string Message { get; set; } = string.Empty;
    public string? Tag { get; set; } // e.g. "Teamwork", "Innovation", "Above & Beyond"
    public int LikeCount { get; set; } = 0;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<ShoutoutLike> Likes { get; set; } = new List<ShoutoutLike>();
}

public class ShoutoutLike
{
    public int Id { get; set; }
    public int ShoutoutId { get; set; }
    public Shoutout Shoutout { get; set; } = null!;
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
