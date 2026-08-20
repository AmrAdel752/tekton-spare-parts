using System.Net;
using System.Net.Mail;

namespace TektonAPI.Services.Email;

/// <summary>
/// Sends transactional emails over SMTP. If no SMTP host is configured (the default for a
/// local/demo run) it simply logs the email instead of failing, so the rest of the app keeps
/// working without any external setup.
/// </summary>
public class SmtpEmailSender : IEmailSender
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<SmtpEmailSender> _logger;

    public SmtpEmailSender(IConfiguration configuration, ILogger<SmtpEmailSender> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendAsync(string toAddress, string subject, string htmlBody)
    {
        var smtpSettings = _configuration.GetSection("Smtp");
        var host = smtpSettings["Host"];

        if (string.IsNullOrWhiteSpace(host))
        {
            _logger.LogInformation(
                "SMTP is not configured — skipping real send. Would email {To}: {Subject}",
                toAddress,
                subject);
            return;
        }

        try
        {
            var port = int.TryParse(smtpSettings["Port"], out var parsedPort) ? parsedPort : 587;
            var fromAddress = smtpSettings["FromAddress"] ?? "no-reply@tekton.local";
            var fromName = smtpSettings["FromName"] ?? "TEKTON";

            using var client = new SmtpClient(host, port)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(smtpSettings["Username"], smtpSettings["Password"]),
            };

            using var message = new MailMessage
            {
                From = new MailAddress(fromAddress, fromName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true,
            };
            message.To.Add(toAddress);

            await client.SendMailAsync(message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {To}", toAddress);
        }
    }
}
