namespace TektonAPI.Models.Leads;

public class QuoteRequest
{
    public int Id { get; set; }

    public string CustomerName { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public string? Email { get; set; }

    public string? Company { get; set; }

    public string? Message { get; set; }

    public QuoteStatus Status { get; set; } = QuoteStatus.New;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<QuoteRequestItem> Items { get; set; } = new();
}
