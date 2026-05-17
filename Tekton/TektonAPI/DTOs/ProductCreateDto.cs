namespace TektonAPI.DTOs;

public class ProductCreateDto
{
    public string Name { get; set; } = string.Empty;

    public string ProductNumber { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string Category { get; set; } = string.Empty;

    public string CarModel { get; set; } = string.Empty;

    public bool IsFeatured { get; set; }

    public bool IsOnOffer { get; set; }
}