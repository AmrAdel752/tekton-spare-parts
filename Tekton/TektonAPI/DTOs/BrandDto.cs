using System.ComponentModel.DataAnnotations;

namespace TektonAPI.DTOs;

public class BrandDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    public string LogoUrl { get; set; } = string.Empty;
}
