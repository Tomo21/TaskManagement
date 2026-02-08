using Microsoft.EntityFrameworkCore;
using TaskManagement.Api.Models;

namespace TaskManagement.Api.Data;

/// <summary>
/// Entity Framework Core database context.
/// Configures the SQLite database schema for tasks and users.
/// </summary>
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<TaskItem> Tasks => Set<TaskItem>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Task entity configuration
        modelBuilder.Entity<TaskItem>(entity =>
        {
            entity.HasIndex(t => t.Status);
            entity.HasIndex(t => t.Priority);
            entity.HasIndex(t => t.SortOrder);
            entity.HasIndex(t => t.CreatedAt);

            entity.Property(t => t.Status)
                  .HasConversion<int>();

            entity.Property(t => t.Priority)
                  .HasConversion<int>();

            // Relationship: User -> Tasks (optional, for auth feature)
            entity.HasOne(t => t.User)
                  .WithMany(u => u.Tasks)
                  .HasForeignKey(t => t.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // User entity configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
            entity.HasIndex(u => u.Username).IsUnique();
        });

        // Seed some initial tasks for demo purposes
        modelBuilder.Entity<TaskItem>().HasData(
            new TaskItem
            {
                Id = 1,
                Title = "Set up project structure",
                Description = "Initialize the .NET backend and React frontend projects",
                Status = TaskItemStatus.Completed,
                Priority = TaskPriority.High,
                SortOrder = 0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new TaskItem
            {
                Id = 2,
                Title = "Design database schema",
                Description = "Create the entity models and configure EF Core relationships",
                Status = TaskItemStatus.Completed,
                Priority = TaskPriority.High,
                SortOrder = 1,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new TaskItem
            {
                Id = 3,
                Title = "Implement REST API endpoints",
                Description = "Build CRUD controllers with proper validation and error handling",
                Status = TaskItemStatus.InProgress,
                Priority = TaskPriority.Critical,
                SortOrder = 0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new TaskItem
            {
                Id = 4,
                Title = "Build React frontend",
                Description = "Create responsive UI with task list, filters, and forms",
                Status = TaskItemStatus.Pending,
                Priority = TaskPriority.High,
                SortOrder = 0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new TaskItem
            {
                Id = 5,
                Title = "Write unit tests",
                Description = "Add xUnit tests for API controllers and service layer",
                Status = TaskItemStatus.Pending,
                Priority = TaskPriority.Medium,
                SortOrder = 1,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        );
    }
}
