using TektonAPI.Enums;

namespace TektonAPI.DTOs;

public class ProductImageUploadDto
{
    public IFormFile File { get; set; } = null!;

    public ProductImageType ImageType { get; set; }
}