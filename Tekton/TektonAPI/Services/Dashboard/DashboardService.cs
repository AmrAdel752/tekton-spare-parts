using Microsoft.EntityFrameworkCore;
using TektonAPI.Data;
using TektonAPI.DTOs;
using TektonAPI.Models.Leads;

namespace TektonAPI.Services.Dashboard;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;

    public DashboardService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var sixMonthsAgo = DateTime.UtcNow.AddMonths(-5).Date;
        sixMonthsAgo = new DateTime(sixMonthsAgo.Year, sixMonthsAgo.Month, 1);

        var summary = new DashboardSummaryDto
        {
            TotalProducts = await _context.Products.CountAsync(),
            TotalCategories = await _context.Categories.CountAsync(),
            TotalBrands = await _context.Brands.CountAsync(),
            FeaturedProducts = await _context.Products.CountAsync(p => p.IsFeatured),
            ProductsOnOffer = await _context.Products.CountAsync(p => p.IsOnOffer),
            NewQuoteRequests = await _context.QuoteRequests.CountAsync(q => q.Status == QuoteStatus.New),
            TotalQuoteRequests = await _context.QuoteRequests.CountAsync(),
            UnreadContactMessages = await _context.ContactMessages.CountAsync(m => !m.IsRead),
            NewsletterSubscribers = await _context.NewsletterSubscribers.CountAsync(),
        };

        var recentQuoteRequests = await _context.QuoteRequests
            .Include(q => q.Items)
            .OrderByDescending(q => q.CreatedAt)
            .Take(8)
            .Select(q => new RecentQuoteRequestDto
            {
                Id = q.Id,
                CustomerName = q.CustomerName,
                ItemCount = q.Items.Count,
                Status = q.Status.ToString(),
                CreatedAt = q.CreatedAt,
            })
            .ToListAsync();
        summary.RecentQuoteRequests = recentQuoteRequests;

        var topProducts = await _context.QuoteRequestItems
            .Include(i => i.Product)
            .GroupBy(i => new { i.ProductId, i.Product.Name })
            .Select(g => new TopProductDto
            {
                ProductId = g.Key.ProductId,
                Name = g.Key.Name,
                RequestCount = g.Sum(i => i.Quantity),
            })
            .OrderByDescending(p => p.RequestCount)
            .Take(5)
            .ToListAsync();
        summary.MostRequestedProducts = topProducts;

        var quotesInRange = await _context.QuoteRequests
            .Where(q => q.CreatedAt >= sixMonthsAgo)
            .Select(q => q.CreatedAt)
            .ToListAsync();

        var monthly = new List<MonthlyCountDto>();
        for (var i = 0; i < 6; i++)
        {
            var monthStart = sixMonthsAgo.AddMonths(i);
            var count = quotesInRange.Count(d => d.Year == monthStart.Year && d.Month == monthStart.Month);
            monthly.Add(new MonthlyCountDto
            {
                Label = monthStart.ToString("MMM"),
                Count = count,
            });
        }
        summary.QuoteRequestsByMonth = monthly;

        return summary;
    }
}
