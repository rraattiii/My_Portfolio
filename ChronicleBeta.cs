using System.Globalization;
using System.Security.Cryptography;

namespace RatiKotchuashvili_Portfolio;

// This specific public beta is hosted on Pages. GitHub Releases remains a separate channel.
public static class ChronicleBeta
{
    public const string Slug = "warband-chronicle";
    public const string Version = "0.9.0-beta.3";
    public const long Bytes = 49_013_351;
    public const string Sha256 = "A7A25F65FAC5B4164CF2058FCCBFCFD1882C3C48AC2B76706338AE01F5073EA3";
    public const string Filename = $"WarbandChronicle-{Version}-win-x64.zip";
    public const string Url = $"/downloads/{Slug}/{Filename}";
    public const string Checksum = Url + ".sha256";
    public const string Title = "Warband Chronicle — Free Mount & Blade: Warband Campaign Tracker";
    public static string Size => (Bytes / 1_000_000m).ToString("0.00", CultureInfo.InvariantCulture) + " MB";
    public static readonly string[] Changes =
    [
        "Recording now shows the next action first. Open View details for the full waiting list.",
        "If a backup fails, you can see whether the journal entry was saved and retry a retained copy.",
        "Opening an earlier entry keeps later saves on the same timeline in reach.",
        "The example journal shows its selected entry as soon as it opens.",
        "Recovery shows where the exported file went and when to stop to protect an occupied slot."
    ];

    public static void Verify(string webRoot)
    {
        var file = Path.Combine(webRoot, Url.TrimStart('/'));
        var files = Directory.EnumerateFileSystemEntries(Path.GetDirectoryName(file)!)
            .Select(Path.GetFileName).Order(StringComparer.Ordinal);
        if (!files.SequenceEqual([Filename, Filename + ".sha256"]))
            throw new InvalidDataException("Expected only the Chronicle ZIP and its checksum.");
        using var stream = File.OpenRead(file);
        if (stream.Length != Bytes || Convert.ToHexString(SHA256.HashData(stream)) != Sha256 ||
            File.ReadAllText(file + ".sha256").TrimEnd() != $"{Sha256}  {Filename}")
            throw new InvalidDataException("Chronicle download or checksum differs from the approved release.");
    }
}
