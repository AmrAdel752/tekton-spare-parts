using System.ComponentModel.DataAnnotations;

namespace TektonAPI.DTOs;

public class NewsletterSubscribeDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;
}
