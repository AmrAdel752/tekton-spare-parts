using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using TektonAPI.Data;
using TektonAPI.DTOs;
using TektonAPI.Models.Leads;
using TektonAPI.Services.Email;

namespace TektonAPI.Controllers;

[ApiController]
[Route("api/contact")]
public class ContactController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IEmailSender _emailSender;
    private readonly IConfiguration _configuration;

    public ContactController(AppDbContext context, IEmailSender emailSender, IConfiguration configuration)
    {
        _context = context;
        _emailSender = emailSender;
        _configuration = configuration;
    }

    [HttpPost]
    [EnableRateLimiting("public-write")]
    public async Task<IActionResult> Create(ContactMessageCreateDto dto)
    {
        var message = new ContactMessage
        {
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone,
            Subject = dto.Subject,
            Message = dto.Message,
        };

        _context.ContactMessages.Add(message);
        await _context.SaveChangesAsync();

        var notifyAddress = _configuration["Notifications:SalesEmail"];
        if (!string.IsNullOrWhiteSpace(notifyAddress))
        {
            await _emailSender.SendAsync(
                notifyAddress,
                $"New contact message from {message.Name}",
                $"<p>{System.Net.WebUtility.HtmlEncode(message.Message)}</p><p>Reply to: {message.Email}</p>");
        }

        return CreatedAtAction(nameof(GetById), new { id = message.Id }, new { message.Id });
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var messages = await _context.ContactMessages.OrderByDescending(m => m.CreatedAt).ToListAsync();
        return Ok(messages);
    }

    [Authorize]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var message = await _context.ContactMessages.FindAsync(id);
        return message is null ? NotFound() : Ok(message);
    }

    [Authorize]
    [HttpPut("{id:int}/read")]
    public async Task<IActionResult> MarkRead(int id)
    {
        var message = await _context.ContactMessages.FindAsync(id);
        if (message is null)
        {
            return NotFound();
        }

        message.IsRead = true;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var message = await _context.ContactMessages.FindAsync(id);
        if (message is null)
        {
            return NotFound();
        }

        _context.ContactMessages.Remove(message);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
