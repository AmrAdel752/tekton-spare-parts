using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using TektonAPI.Data;
using TektonAPI.DTOs;
using TektonAPI.Models.Leads;

namespace TektonAPI.Controllers;

[ApiController]
[Route("api/newsletter")]
public class NewsletterController : ControllerBase
{
    private readonly AppDbContext _context;

    public NewsletterController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    [EnableRateLimiting("public-write")]
    public async Task<IActionResult> Subscribe(NewsletterSubscribeDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var alreadySubscribed = await _context.NewsletterSubscribers.AnyAsync(s => s.Email == email);
        if (alreadySubscribed)
        {
            return Ok(new { message = "Already subscribed." });
        }

        _context.NewsletterSubscribers.Add(new NewsletterSubscriber { Email = email });
        await _context.SaveChangesAsync();

        return Ok(new { message = "Subscribed." });
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var subscribers = await _context.NewsletterSubscribers
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();

        return Ok(subscribers);
    }
}
