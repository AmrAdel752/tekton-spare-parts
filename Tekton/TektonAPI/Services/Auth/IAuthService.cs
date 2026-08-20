using TektonAPI.DTOs;

namespace TektonAPI.Services.Auth;

public interface IAuthService
{
    Task<AuthResponseDto?> LoginAsync(string username, string password);

    Task<AuthResponseDto?> RefreshAsync(string refreshToken);

    Task<bool> ChangePasswordAsync(int adminUserId, string currentPassword, string newPassword);

    Task RevokeRefreshTokenAsync(string refreshToken);
}
