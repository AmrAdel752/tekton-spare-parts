using System.ComponentModel.DataAnnotations;
using TektonAPI.Models.Leads;

namespace TektonAPI.DTOs;

public class QuoteRequestItemDto
{
    [Required]
    public int ProductId { get; set; }

    [Range(1, 999)]
    public int Quantity { get; set; } = 1;

    public string? Note { get; set; }
}

public class QuoteRequestCreateDto
{
    [Required, MaxLength(150)]
    public string CustomerName { get; set; } = string.Empty;

    [Required, MaxLength(40)]
    public string Phone { get; set; } = string.Empty;

    [EmailAddress]
    public string? Email { get; set; }

    [MaxLength(150)]
    public string? Company { get; set; }

    public string? Message { get; set; }

    [Required, MinLength(1, ErrorMessage = "At least one product is required.")]
    public List<QuoteRequestItemDto> Items { get; set; } = new();
}

public class QuoteStatusUpdateDto
{
    [Required]
    public QuoteStatus Status { get; set; }
}
