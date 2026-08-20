using TektonAPI.DTOs;

namespace TektonAPI.Services.Dashboard;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();
}
