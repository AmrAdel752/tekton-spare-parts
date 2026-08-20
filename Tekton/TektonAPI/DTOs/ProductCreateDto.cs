using System.ComponentModel.DataAnnotations;

namespace TektonAPI.DTOs;

public class ProductCreateDto
{
    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(200)]
    public string NameAr { get; set; } = string.Empty;

    [Required, MaxLength(80)]
    public string ProductNumber { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    public string DescriptionAr { get; set; } = string.Empty;

    public int? CategoryId { get; set; }

    public int? BrandId { get; set; }

    [MaxLength(120)]
    public string CarModel { get; set; } = string.Empty;

    public bool IsFeatured { get; set; }

    public bool IsOnOffer { get; set; }
}
