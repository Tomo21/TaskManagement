using System.ComponentModel.DataAnnotations;

namespace TaskManagement.Api.Models;

/// <summary>
/// Represents a task entity in the system.
/// Each task has a title, optional description, status, priority, and timestamps.
/// </summary>
public class TaskItem
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    public TaskItemStatus Status { get; set; } = TaskItemStatus.Pending;

    public TaskPriority Priority { get; set; } = TaskPriority.Medium;

    /// <summary>
    /// Sort order for drag-and-drop reordering within the same status column.
    /// </summary>
    public int SortOrder { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? DueDate { get; set; }

    /// <summary>
    /// Foreign key linking task to the user who created it.
    /// </summary>
    public int? UserId { get; set; }
    public User? User { get; set; }
}

/// <summary>
/// Possible statuses for a task.
/// </summary>
public enum TaskItemStatus
{
    Pending = 0,
    InProgress = 1,
    Completed = 2
}

/// <summary>
/// Priority levels for tasks, used for sorting and filtering.
/// </summary>
public enum TaskPriority
{
    Low = 0,
    Medium = 1,
    High = 2,
    Critical = 3
}
