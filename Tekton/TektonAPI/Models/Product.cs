using System.Text.Json.Serialization;
using TektonAPI.Models.Leads;

namespace TektonAPI.Models;

public class Product
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string NameAr { get; set; } = string.Empty;

    public string ProductNumber { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string DescriptionAr { get; set; } = string.Empty;

    public int? CategoryId { get; set; }

    public Category? Category { get; set; }

    public int? BrandId { get; set; }

    public Brand? Brand { get; set; }

    public string CarModel { get; set; } = string.Empty;

    public bool IsFeatured { get; set; }

    public bool IsOnOffer { get; set; }

    public int ViewCount { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<ProductImage> Images { get; set; } = new();

    public List<ProductSpecification> Specifications { get; set; } = new();

    [JsonIgnore]
    public List<QuoteRequestItem> QuoteRequestItems { get; set; } = new();
}
