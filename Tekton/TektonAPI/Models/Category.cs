using System.Text.Json.Serialization;

namespace TektonAPI.Models;

public class Category
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string NameAr { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string IconUrl { get; set; } = string.Empty;

    [JsonIgnore]
    public List<Product> Products { get; set; } = new();
}
