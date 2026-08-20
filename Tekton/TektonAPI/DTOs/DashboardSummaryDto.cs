namespace TektonAPI.DTOs;

public class DashboardSummaryDto
{
    public int TotalProducts { get; set; }

    public int TotalCategories { get; set; }

    public int TotalBrands { get; set; }

    public int FeaturedProducts { get; set; }

    public int ProductsOnOffer { get; set; }

    public int NewQuoteRequests { get; set; }

    public int TotalQuoteRequests { get; set; }

    public int UnreadContactMessages { get; set; }

    public int NewsletterSubscribers { get; set; }

    public List<MonthlyCountDto> QuoteRequestsByMonth { get; set; } = new();

    public List<TopProductDto> MostRequestedProducts { get; set; } = new();

    public List<RecentQuoteRequestDto> RecentQuoteRequests { get; set; } = new();
}

public class MonthlyCountDto
{
    public string Label { get; set; } = string.Empty;

    public int Count { get; set; }
}

public class TopProductDto
{
    public int ProductId { get; set; }

    public string Name { get; set; } = string.Empty;

    public int RequestCount { get; set; }
}

public class RecentQuoteRequestDto
{
    public int Id { get; set; }

    public string CustomerName { get; set; } = string.Empty;

    public int ItemCount { get; set; }

    public string Status { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}
