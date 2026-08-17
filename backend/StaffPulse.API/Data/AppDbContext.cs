using Microsoft.EntityFrameworkCore;
using StaffPulse.API.Models.Employees;
using StaffPulse.API.Models.Leave;
using StaffPulse.API.Models.Recognition;
using StaffPulse.API.Models.Training;

namespace StaffPulse.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<LeaveRequest> LeaveRequests => Set<LeaveRequest>();
    public DbSet<EotmNomination> EotmNominations => Set<EotmNomination>();
    public DbSet<EotmWinner> EotmWinners => Set<EotmWinner>();
    public DbSet<Shoutout> Shoutouts => Set<Shoutout>();
    public DbSet<ShoutoutLike> ShoutoutLikes => Set<ShoutoutLike>();
    public DbSet<TrainingModule> TrainingModules => Set<TrainingModule>();
    public DbSet<TrainingProgress> TrainingProgress => Set<TrainingProgress>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Employee>()
            .HasIndex(e => e.Email)
            .IsUnique();

        modelBuilder.Entity<EotmNomination>()
            .HasOne(n => n.Nominee)
            .WithMany()
            .HasForeignKey(n => n.NomineeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<EotmNomination>()
            .HasOne(n => n.Nominator)
            .WithMany()
            .HasForeignKey(n => n.NominatorId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Shoutout>()
            .HasOne(s => s.FromEmployee)
            .WithMany()
            .HasForeignKey(s => s.FromEmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Shoutout>()
            .HasOne(s => s.ToEmployee)
            .WithMany()
            .HasForeignKey(s => s.ToEmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<LeaveRequest>()
            .HasOne(l => l.Employee)
            .WithMany(e => e.LeaveRequests)
            .HasForeignKey(l => l.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<LeaveRequest>()
            .HasOne(l => l.ReviewedBy)
            .WithMany()
            .HasForeignKey(l => l.ReviewedById)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
