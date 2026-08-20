using System.Text.Json.Serialization;
using TektonAPI.Enums;

namespace TektonAPI.Models;

public class ProductImage
{
    public int Id { get; set; }

    public string ImageUrl { get; set; } = string.Empty;

    public ProductImageType ImageType { get; set; }

    public int SortOrder { get; set; }

    public int ProductId { get; set; }

    [JsonIgnore]
    public Product Product { get; set; } = null!;
}
