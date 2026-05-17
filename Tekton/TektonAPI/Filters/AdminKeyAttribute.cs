using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace TektonAPI.Filters;

public class AdminKeyAttribute : Attribute, IAuthorizationFilter
{
    private const string HeaderName = "X-Admin-Key";

    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var configuration = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>();
        var adminKey = configuration["AdminSettings:AdminKey"];

        if (!context.HttpContext.Request.Headers.TryGetValue(HeaderName, out var providedKey))
        {
            context.Result = new UnauthorizedObjectResult("Admin key is missing");
            return;
        }

        if (providedKey != adminKey)
        {
            context.Result = new UnauthorizedObjectResult("Invalid admin key");
        }
    }
}