using System.Text.Json.Serialization;

namespace TektonAPI.Models;

public class Brand
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string LogoUrl { get; set; } = string.Empty;

    [JsonIgnore]
    public List<Product> Products { get; set; } = new();
}
