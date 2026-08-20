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
[Route("api/quote-requests")]
public class QuoteRequestsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IEmailSender _emailSender;
    private readonly IConfiguration _configuration;

    public QuoteRequestsController(AppDbContext context, IEmailSender emailSender, IConfiguration configuration)
    {
        _context = context;
        _emailSender = emailSender;
        _configuration = configuration;
    }

    [HttpPost]
    [EnableRateLimiting("public-write")]
    public async Task<IActionResult> Create(QuoteRequestCreateDto dto)
    {
        var productIds = dto.Items.Select(i => i.ProductId).Distinct().ToList();
        var validProductCount = await _context.Products.CountAsync(p => productIds.Contains(p.Id));
        if (validProductCount != productIds.Count)
        {
            return BadRequest(new { message = "One or more products in the request do not exist." });
        }

        var quoteRequest = new QuoteRequest
        {
            CustomerName = dto.CustomerName,
            Phone = dto.Phone,
            Email = dto.Email,
            Company = dto.Company,
            Message = dto.Message,
            Status = QuoteStatus.New,
            Items = dto.Items.Select(i => new QuoteRequestItem
            {
                ProductId = i.ProductId,
                Quantity = i.Quantity,
                Note = i.Note,
            }).ToList(),
        };

        _context.QuoteRequests.Add(quoteRequest);
        await _context.SaveChangesAsync();

        var notifyAddress = _configuration["Notifications:SalesEmail"];
        if (!string.IsNullOrWhiteSpace(notifyAddress))
        {
            await _emailSender.SendAsync(
                notifyAddress,
                $"New quote request from {quoteRequest.CustomerName}",
                $"<p>{quoteRequest.CustomerName} ({quoteRequest.Phone}) requested a quote for {quoteRequest.Items.Count} item(s).</p>");
        }

        if (!string.IsNullOrWhiteSpace(quoteRequest.Email))
        {
            await _emailSender.SendAsync(
                quoteRequest.Email,
                "We received your quote request — TEKTON",
                $"<p>Hi {quoteRequest.CustomerName}, thanks for your request. Our sales team will contact you shortly.</p>");
        }

        return CreatedAtAction(nameof(GetById), new { id = quoteRequest.Id }, new { quoteRequest.Id });
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] QuoteStatus? status)
    {
        var query = _context.QuoteRequests
            .Include(q => q.Items)
            .ThenInclude(i => i.Product)
            .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(q => q.Status == status.Value);
        }

        var results = await query.OrderByDescending(q => q.CreatedAt).ToListAsync();
        return Ok(results);
    }

    [Authorize]
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var quoteRequest = await _context.QuoteRequests
            .Include(q => q.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(q => q.Id == id);

        return quoteRequest is null ? NotFound() : Ok(quoteRequest);
    }

    [Authorize]
    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, QuoteStatusUpdateDto dto)
    {
        var quoteRequest = await _context.QuoteRequests.FindAsync(id);
        if (quoteRequest is null)
        {
            return NotFound();
        }

        quoteRequest.Status = dto.Status;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var quoteRequest = await _context.QuoteRequests.FindAsync(id);
        if (quoteRequest is null)
        {
            return NotFound();
        }

        _context.QuoteRequests.Remove(quoteRequest);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
