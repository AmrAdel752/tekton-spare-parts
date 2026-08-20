using System.Globalization;

namespace TektonAPI.Services.Seeding;

/// <summary>
/// Generates simple branded SVG "product photo" placeholders for demo/seed data, so seeded
/// categories don't render with a broken image icon before a real photo is uploaded.
/// </summary>
public static class PlaceholderImageGenerator
{
    private static readonly Dictionary<string, string> IconPaths = new()
    {
        ["gear"] = "M50 30a20 20 0 100 40 20 20 0 000-40zm0 12a8 8 0 110 16 8 8 0 010-16z" +
                   "M50 6l4 10h-8zM50 94l-4-10h8zM6 50l10-4v8zM94 50l-10 4v-8z" +
                   "M18 18l9 6-4 7-9-6zM82 82l-9-6 4-7 9 6zM18 82l9-6-4-7-9 6zM82 18l-9 6 4 7 9-6z",
        ["disc"] = "M50 12a38 38 0 100 76 38 38 0 000-76zm0 12a26 26 0 110 52 26 26 0 010-52z" +
                   "M50 40a10 10 0 100 20 10 10 0 000-20z",
        ["bolt"] = "M56 8L24 56h20l-6 36 34-50H52z",
        ["spring"] = "M30 14h40M30 24h40M35 34l30 0M30 44h40M35 54h30M30 64h40M35 74h30M30 84h40",
        ["funnel"] = "M18 16h64l-22 30v34l-20 8V46z",
        ["fan"] = "M50 50a8 8 0 100-16 18 18 0 01-18-18 8 8 0 10-16 0 18 18 0 0118 18 8 8 0 100 16 18 18 0 01-18 18 8 8 0 1016 0 18 18 0 0118-18 8 8 0 1016 0 18 18 0 01-18-18 8 8 0 100-16 18 18 0 0118 18z",
        ["wheel"] = "M50 14a36 36 0 100 72 36 36 0 000-72zm0 12a24 24 0 110 48 24 24 0 010-48zM50 32v10M50 58v10M32 50h10M58 50h10",
        ["light"] = "M20 40a30 30 0 0160 0v14L50 66 20 54zM38 74h24l-4 10H42z",
        ["plug"] = "M40 8h20v22h-20zM46 30h8v14h-8zM30 44h40l-6 34H36zM46 78v14",
    };

    public static string BuildSvg(string label, string accentHex, string iconKey)
    {
        var iconPath = IconPaths.TryGetValue(iconKey, out var path) ? path : IconPaths["gear"];
        var safeLabel = System.Net.WebUtility.HtmlEncode(label.ToUpper(CultureInfo.InvariantCulture));

        return $$"""
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
          <defs>
            <radialGradient id="bg" cx="50%" cy="38%" r="75%">
              <stop offset="0%" stop-color="#1b2130"/>
              <stop offset="100%" stop-color="#080a12"/>
            </radialGradient>
            <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="{{accentHex}}"/>
              <stop offset="100%" stop-color="#7a0d18"/>
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="url(#bg)"/>
          <circle cx="320" cy="190" r="120" fill="{{accentHex}}" opacity="0.12"/>
          <circle cx="320" cy="190" r="86" fill="none" stroke="{{accentHex}}" stroke-opacity="0.35" stroke-width="1.5"/>
          <g transform="translate(220 90) scale(1)">
            <path d="{{iconPath}}" fill="url(#accent)"/>
          </g>
          <text x="320" y="392" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" letter-spacing="3" fill="#eef1f8">{{safeLabel}}</text>
          <text x="320" y="422" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" letter-spacing="4" fill="#8b93a7">TEKTON GENUINE PART</text>
          <rect x="270" y="440" width="100" height="3" fill="{{accentHex}}"/>
        </svg>
        """;
    }
}
