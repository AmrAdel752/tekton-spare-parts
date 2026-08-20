using System.Net;
using System.Text.Json;

namespace TektonAPI.Middleware;

/// <summary>
/// Catches unhandled exceptions anywhere in the pipeline and turns them into a consistent
/// JSON error envelope instead of leaking stack traces or returning a bare 500.
/// </summary>
public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    private readonly IHostEnvironment _environment;

    public ExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<ExceptionHandlingMiddleware> logger,
        IHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            var traceId = context.TraceIdentifier;
            _logger.LogError(ex, "Unhandled exception. TraceId: {TraceId}", traceId);

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;

            var payload = new
            {
                status = 500,
                title = "An unexpected error occurred.",
                traceId,
                detail = _environment.IsDevelopment() ? ex.Message : null,
            };

            await context.Response.WriteAsync(JsonSerializer.Serialize(payload));
        }
    }
}
