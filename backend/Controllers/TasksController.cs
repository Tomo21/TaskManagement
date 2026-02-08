using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Api.Data;
using TaskManagement.Api.DTOs;
using TaskManagement.Api.Models;

namespace TaskManagement.Api.Controllers;

/// <summary>
/// API controller for managing tasks.
/// Provides endpoints for CRUD operations, filtering by status/priority, and drag-and-drop reordering.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<TasksController> _logger;

    public TasksController(AppDbContext context, ILogger<TasksController> logger)
    {
        _context = context;
        _logger = logger;
    }

    /// <summary>
    /// Get all tasks with optional filtering by status and priority.
    /// </summary>
    /// <param name="status">Filter by task status (Pending, InProgress, Completed)</param>
    /// <param name="priority">Filter by task priority (Low, Medium, High, Critical)</param>
    /// <param name="search">Search in title and description</param>
    /// <param name="sortBy">Sort field: createdAt, dueDate, priority, title (default: sortOrder)</param>
    /// <param name="sortDesc">Sort descending if true (default: false)</param>
    /// <returns>List of tasks matching the filter criteria</returns>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<TaskResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TaskResponseDto>>> GetTasks(
        [FromQuery] TaskItemStatus? status,
        [FromQuery] TaskPriority? priority,
        [FromQuery] string? search,
        [FromQuery] string? sortBy,
        [FromQuery] bool sortDesc = false)
    {
        var query = _context.Tasks.AsNoTracking().AsQueryable();

        // Apply filters
        if (status.HasValue)
            query = query.Where(t => t.Status == status.Value);

        if (priority.HasValue)
            query = query.Where(t => t.Priority == priority.Value);

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(t =>
                t.Title.Contains(search) ||
                (t.Description != null && t.Description.Contains(search)));

        // Apply sorting
        query = sortBy?.ToLower() switch
        {
            "createdat" => sortDesc ? query.OrderByDescending(t => t.CreatedAt) : query.OrderBy(t => t.CreatedAt),
            "duedate" => sortDesc ? query.OrderByDescending(t => t.DueDate) : query.OrderBy(t => t.DueDate),
            "priority" => sortDesc ? query.OrderByDescending(t => t.Priority) : query.OrderBy(t => t.Priority),
            "title" => sortDesc ? query.OrderByDescending(t => t.Title) : query.OrderBy(t => t.Title),
            _ => query.OrderBy(t => t.SortOrder).ThenByDescending(t => t.CreatedAt)
        };

        var tasks = await query.Select(t => MapToDto(t)).ToListAsync();

        _logger.LogInformation("Retrieved {Count} tasks", tasks.Count);
        return Ok(tasks);
    }

    /// <summary>
    /// Get a single task by its ID.
    /// </summary>
    /// <param name="id">The task ID</param>
    /// <returns>The task if found</returns>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(TaskResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskResponseDto>> GetTask(int id)
    {
        var task = await _context.Tasks.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id);
        if (task is null)
            return NotFound(new { message = $"Task with ID {id} not found." });

        return Ok(MapToDto(task));
    }

    /// <summary>
    /// Create a new task.
    /// </summary>
    /// <param name="dto">Task creation data</param>
    /// <returns>The newly created task</returns>
    [HttpPost]
    [ProducesResponseType(typeof(TaskResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<TaskResponseDto>> CreateTask([FromBody] CreateTaskDto dto)
    {
        // Determine next sort order for the Pending status
        var maxSortOrder = await _context.Tasks
            .Where(t => t.Status == TaskItemStatus.Pending)
            .MaxAsync(t => (int?)t.SortOrder) ?? -1;

        var task = new TaskItem
        {
            Title = dto.Title.Trim(),
            Description = dto.Description?.Trim(),
            Priority = dto.Priority,
            DueDate = dto.DueDate,
            Status = TaskItemStatus.Pending,
            SortOrder = maxSortOrder + 1,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Created task {Id}: {Title}", task.Id, task.Title);
        return CreatedAtAction(nameof(GetTask), new { id = task.Id }, MapToDto(task));
    }

    /// <summary>
    /// Update an existing task. Supports partial updates.
    /// </summary>
    /// <param name="id">The task ID to update</param>
    /// <param name="dto">Fields to update</param>
    /// <returns>The updated task</returns>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(TaskResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<TaskResponseDto>> UpdateTask(int id, [FromBody] UpdateTaskDto dto)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task is null)
            return NotFound(new { message = $"Task with ID {id} not found." });

        // Apply partial updates — only modify fields that were provided
        if (dto.Title is not null)
            task.Title = dto.Title.Trim();

        if (dto.Description is not null)
            task.Description = dto.Description.Trim();

        if (dto.Status.HasValue)
            task.Status = dto.Status.Value;

        if (dto.Priority.HasValue)
            task.Priority = dto.Priority.Value;

        if (dto.DueDate.HasValue)
            task.DueDate = dto.DueDate.Value;

        task.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        _logger.LogInformation("Updated task {Id}", task.Id);
        return Ok(MapToDto(task));
    }

    /// <summary>
    /// Toggle task completion status between Completed and Pending.
    /// </summary>
    /// <param name="id">The task ID</param>
    /// <returns>The updated task</returns>
    [HttpPatch("{id:int}/toggle")]
    [ProducesResponseType(typeof(TaskResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskResponseDto>> ToggleTaskStatus(int id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task is null)
            return NotFound(new { message = $"Task with ID {id} not found." });

        // Toggle between Completed and Pending
        task.Status = task.Status == TaskItemStatus.Completed
            ? TaskItemStatus.Pending
            : TaskItemStatus.Completed;

        task.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        _logger.LogInformation("Toggled task {Id} to {Status}", task.Id, task.Status);
        return Ok(MapToDto(task));
    }

    /// <summary>
    /// Reorder tasks by providing a new ordered list of task IDs.
    /// Used for drag-and-drop functionality.
    /// </summary>
    /// <param name="dto">Ordered list of task IDs</param>
    /// <returns>No content on success</returns>
    [HttpPut("reorder")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ReorderTasks([FromBody] ReorderTasksDto dto)
    {
        if (dto.TaskIds.Count == 0)
            return BadRequest(new { message = "Task IDs list cannot be empty." });

        var tasks = await _context.Tasks
            .Where(t => dto.TaskIds.Contains(t.Id))
            .ToListAsync();

        // Update sort order based on position in the provided list
        for (int i = 0; i < dto.TaskIds.Count; i++)
        {
            var task = tasks.FirstOrDefault(t => t.Id == dto.TaskIds[i]);
            if (task is not null)
            {
                task.SortOrder = i;
                task.UpdatedAt = DateTime.UtcNow;
            }
        }

        await _context.SaveChangesAsync();

        _logger.LogInformation("Reordered {Count} tasks", dto.TaskIds.Count);
        return NoContent();
    }

    /// <summary>
    /// Delete a task by ID.
    /// </summary>
    /// <param name="id">The task ID to delete</param>
    /// <returns>No content on success</returns>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task is null)
            return NotFound(new { message = $"Task with ID {id} not found." });

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Deleted task {Id}", task.Id);
        return NoContent();
    }

    /// <summary>
    /// Maps a TaskItem entity to a TaskResponseDto.
    /// </summary>
    private static TaskResponseDto MapToDto(TaskItem task) => new()
    {
        Id = task.Id,
        Title = task.Title,
        Description = task.Description,
        Status = task.Status,
        Priority = task.Priority,
        SortOrder = task.SortOrder,
        CreatedAt = task.CreatedAt,
        UpdatedAt = task.UpdatedAt,
        DueDate = task.DueDate
    };
}
