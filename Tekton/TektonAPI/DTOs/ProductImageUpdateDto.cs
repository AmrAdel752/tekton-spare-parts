using TektonAPI.Enums;

namespace TektonAPI.DTOs;

public class ProductImageUpdateDto
{
    public ProductImageType ImageType { get; set; }

    public int? SortOrder { get; set; }
}
