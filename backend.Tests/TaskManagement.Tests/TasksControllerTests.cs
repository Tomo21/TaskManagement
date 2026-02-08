using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using TaskManagement.Api.Controllers;
using TaskManagement.Api.Data;
using TaskManagement.Api.DTOs;
using TaskManagement.Api.Models;
using Xunit;

namespace TaskManagement.Tests;

/// <summary>
/// Unit tests for the TasksController.
/// Uses an in-memory database for fast, isolated tests.
/// </summary>
public class TasksControllerTests : IDisposable
{
    private readonly AppDbContext _context;
    private readonly TasksController _controller;

    public TasksControllerTests()
    {
        // Create a fresh in-memory database for each test
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new AppDbContext(options);
        var logger = new Mock<ILogger<TasksController>>();
        _controller = new TasksController(_context, logger.Object);
    }

    public void Dispose()
    {
        _context.Database.EnsureDeleted();
        _context.Dispose();
    }

    // ── GET Tests ──────────────────────────────────

    [Fact]
    public async Task GetTasks_ReturnsEmptyList_WhenNoTasks()
    {
        var result = await _controller.GetTasks(null, null, null, null);

        var okResult = result.Result as OkObjectResult;
        okResult.Should().NotBeNull();
        var tasks = okResult!.Value as List<TaskResponseDto>;
        tasks.Should().BeEmpty();
    }

    [Fact]
    public async Task GetTasks_ReturnsAllTasks()
    {
        // Arrange
        _context.Tasks.AddRange(
            new TaskItem { Title = "Task 1", Status = TaskItemStatus.Pending },
            new TaskItem { Title = "Task 2", Status = TaskItemStatus.Completed }
        );
        await _context.SaveChangesAsync();

        // Act
        var result = await _controller.GetTasks(null, null, null, null);

        // Assert
        var okResult = result.Result as OkObjectResult;
        var tasks = okResult!.Value as List<TaskResponseDto>;
        tasks.Should().HaveCount(2);
    }

    [Fact]
    public async Task GetTasks_FiltersBy_Status()
    {
        // Arrange
        _context.Tasks.AddRange(
            new TaskItem { Title = "Pending task", Status = TaskItemStatus.Pending },
            new TaskItem { Title = "Done task", Status = TaskItemStatus.Completed }
        );
        await _context.SaveChangesAsync();

        // Act
        var result = await _controller.GetTasks(TaskItemStatus.Completed, null, null, null);

        // Assert
        var okResult = result.Result as OkObjectResult;
        var tasks = okResult!.Value as List<TaskResponseDto>;
        tasks.Should().HaveCount(1);
        tasks![0].Title.Should().Be("Done task");
    }

    [Fact]
    public async Task GetTasks_FiltersBy_Priority()
    {
        // Arrange
        _context.Tasks.AddRange(
            new TaskItem { Title = "Low", Priority = TaskPriority.Low },
            new TaskItem { Title = "Critical", Priority = TaskPriority.Critical }
        );
        await _context.SaveChangesAsync();

        // Act
        var result = await _controller.GetTasks(null, TaskPriority.Critical, null, null);

        // Assert
        var okResult = result.Result as OkObjectResult;
        var tasks = okResult!.Value as List<TaskResponseDto>;
        tasks.Should().HaveCount(1);
        tasks![0].Title.Should().Be("Critical");
    }

    [Fact]
    public async Task GetTasks_SearchesBy_TitleAndDescription()
    {
        _context.Tasks.AddRange(
            new TaskItem { Title = "Deploy server", Description = "AWS deployment" },
            new TaskItem { Title = "Write docs", Description = "API documentation" }
        );
        await _context.SaveChangesAsync();

        var result = await _controller.GetTasks(null, null, "deploy", null);

        var okResult = result.Result as OkObjectResult;
        var tasks = okResult!.Value as List<TaskResponseDto>;
        tasks.Should().HaveCount(1);
        tasks![0].Title.Should().Be("Deploy server");
    }

    // ── GET by ID Tests ───────────────────────────

    [Fact]
    public async Task GetTask_ReturnsTask_WhenExists()
    {
        var task = new TaskItem { Title = "Find me" };
        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        var result = await _controller.GetTask(task.Id);

        var okResult = result.Result as OkObjectResult;
        okResult.Should().NotBeNull();
        var dto = okResult!.Value as TaskResponseDto;
        dto!.Title.Should().Be("Find me");
    }

    [Fact]
    public async Task GetTask_Returns404_WhenNotFound()
    {
        var result = await _controller.GetTask(999);
        result.Result.Should().BeOfType<NotFoundObjectResult>();
    }

    // ── CREATE Tests ──────────────────────────────

    [Fact]
    public async Task CreateTask_CreatesAndReturns201()
    {
        var dto = new CreateTaskDto
        {
            Title = "New task",
            Description = "A brand new task",
            Priority = TaskPriority.High
        };

        var result = await _controller.CreateTask(dto);

        var createdResult = result.Result as CreatedAtActionResult;
        createdResult.Should().NotBeNull();
        createdResult!.StatusCode.Should().Be(201);

        var responseDto = createdResult.Value as TaskResponseDto;
        responseDto!.Title.Should().Be("New task");
        responseDto.Priority.Should().Be(TaskPriority.High);
        responseDto.Status.Should().Be(TaskItemStatus.Pending);
    }

    [Fact]
    public async Task CreateTask_TrimsWhitespace()
    {
        var dto = new CreateTaskDto { Title = "  Trimmed title  " };

        var result = await _controller.CreateTask(dto);

        var createdResult = result.Result as CreatedAtActionResult;
        var responseDto = createdResult!.Value as TaskResponseDto;
        responseDto!.Title.Should().Be("Trimmed title");
    }

    // ── UPDATE Tests ──────────────────────────────

    [Fact]
    public async Task UpdateTask_UpdatesFields()
    {
        var task = new TaskItem { Title = "Original" };
        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        var dto = new UpdateTaskDto
        {
            Title = "Updated",
            Status = TaskItemStatus.InProgress
        };

        var result = await _controller.UpdateTask(task.Id, dto);

        var okResult = result.Result as OkObjectResult;
        var responseDto = okResult!.Value as TaskResponseDto;
        responseDto!.Title.Should().Be("Updated");
        responseDto.Status.Should().Be(TaskItemStatus.InProgress);
    }

    [Fact]
    public async Task UpdateTask_Returns404_WhenNotFound()
    {
        var dto = new UpdateTaskDto { Title = "Nope" };
        var result = await _controller.UpdateTask(999, dto);
        result.Result.Should().BeOfType<NotFoundObjectResult>();
    }

    // ── TOGGLE Tests ──────────────────────────────

    [Fact]
    public async Task ToggleTask_TogglesCompletedToPending()
    {
        var task = new TaskItem { Title = "Done task", Status = TaskItemStatus.Completed };
        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        var result = await _controller.ToggleTaskStatus(task.Id);

        var okResult = result.Result as OkObjectResult;
        var dto = okResult!.Value as TaskResponseDto;
        dto!.Status.Should().Be(TaskItemStatus.Pending);
    }

    [Fact]
    public async Task ToggleTask_TogglesPendingToCompleted()
    {
        var task = new TaskItem { Title = "Pending task", Status = TaskItemStatus.Pending };
        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        var result = await _controller.ToggleTaskStatus(task.Id);

        var okResult = result.Result as OkObjectResult;
        var dto = okResult!.Value as TaskResponseDto;
        dto!.Status.Should().Be(TaskItemStatus.Completed);
    }

    // ── DELETE Tests ──────────────────────────────

    [Fact]
    public async Task DeleteTask_RemovesTask()
    {
        var task = new TaskItem { Title = "Delete me" };
        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        var result = await _controller.DeleteTask(task.Id);

        result.Should().BeOfType<NoContentResult>();
        _context.Tasks.Should().BeEmpty();
    }

    [Fact]
    public async Task DeleteTask_Returns404_WhenNotFound()
    {
        var result = await _controller.DeleteTask(999);
        result.Should().BeOfType<NotFoundObjectResult>();
    }

    // ── REORDER Tests ─────────────────────────────

    [Fact]
    public async Task ReorderTasks_UpdatesSortOrder()
    {
        var task1 = new TaskItem { Title = "First", SortOrder = 0 };
        var task2 = new TaskItem { Title = "Second", SortOrder = 1 };
        var task3 = new TaskItem { Title = "Third", SortOrder = 2 };
        _context.Tasks.AddRange(task1, task2, task3);
        await _context.SaveChangesAsync();

        // Reverse the order
        var dto = new ReorderTasksDto
        {
            TaskIds = new List<int> { task3.Id, task2.Id, task1.Id }
        };

        var result = await _controller.ReorderTasks(dto);

        result.Should().BeOfType<NoContentResult>();

        var reloaded1 = await _context.Tasks.FindAsync(task1.Id);
        var reloaded3 = await _context.Tasks.FindAsync(task3.Id);
        reloaded3!.SortOrder.Should().Be(0);
        reloaded1!.SortOrder.Should().Be(2);
    }
}
