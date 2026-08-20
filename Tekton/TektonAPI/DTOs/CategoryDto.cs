using System.ComponentModel.DataAnnotations;

namespace TektonAPI.DTOs;

public class CategoryDto
{
    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(100)]
    public string NameAr { get; set; } = string.Empty;

    [MaxLength(120)]
    public string Slug { get; set; } = string.Empty;

    public string IconUrl { get; set; } = string.Empty;
}
