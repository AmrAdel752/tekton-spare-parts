namespace TektonAPI.Models;

public class Product
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string ProductNumber { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string Category { get; set; } = string.Empty;

    public string CarModel { get; set; } = string.Empty;

    public bool IsFeatured { get; set; }

    public bool IsOnOffer { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<ProductImage> Images { get; set; } = new();

    public List<ProductSpecification> Specifications { get; set; } = new();
}