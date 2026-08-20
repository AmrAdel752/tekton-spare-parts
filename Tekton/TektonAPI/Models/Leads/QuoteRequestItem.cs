using System.Text.Json.Serialization;
using TektonAPI.Models;

namespace TektonAPI.Models.Leads;

public class QuoteRequestItem
{
    public int Id { get; set; }

    public int QuoteRequestId { get; set; }

    [JsonIgnore]
    public QuoteRequest QuoteRequest { get; set; } = null!;

    public int ProductId { get; set; }

    public Product Product { get; set; } = null!;

    public int Quantity { get; set; } = 1;

    public string? Note { get; set; }
}
