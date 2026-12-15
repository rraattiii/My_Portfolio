using System.Globalization;
using System.Security.Cryptography;

namespace RatiKotchuashvili_Portfolio;

// Keep the current prerelease pinned independently of the old Pages download.
public static class ChronicleBeta
{
    public const string Slug = "warband-chronicle";
    public const string Version = "0.9.0-beta.4";
    public const long Bytes = 49_661_950;
    public const string Sha256 = "5E61B0ED1B825B842EEBF97C0A7EDFD57EFBF2B22E9904DB21D8AAF4782F3FC1";
    public const string Filename = $"WarbandChronicle-{Version}-win-x64.zip";
    public const string Release = $"{Catalog.GitHub}/WARBAND-CHRONICLE/releases/tag/v{Version}";
    public const string Url = $"{Catalog.GitHub}/WARBAND-CHRONICLE/releases/download/v{Version}/{Filename}";
    public const string Checksum = Url + ".sha256";
    static byte[] ChecksumBytes => System.Text.Encoding.ASCII.GetBytes($"{Sha256}  {Filename}\n");
    public static int ChecksumSize => ChecksumBytes.Length;
    public static string ChecksumDigest => Convert.ToHexStringLower(SHA256.HashData(ChecksumBytes));
    public const string Title = "Warband Chronicle — Free Mount & Blade: Warband Campaign Tracker";
    public static string Size => (Bytes / 1_000_000m).ToString("0.00", CultureInfo.InvariantCulture) + " MB";
    public static readonly string[] Changes =
    [
        "Windows file properties show the developer, version and source revision.",
        "Download the ZIP, checksum and matching source together on GitHub.",
        "The optional Patreon link opens your browser only when you choose it. Every feature remains free."
    ];
}

// The original beta.3 URLs must keep working for existing users.
public static class ChronicleArchive
{
    public const string Filename = "WarbandChronicle-0.9.0-beta.3-win-x64.zip";
    public const string Url = $"/downloads/{ChronicleBeta.Slug}/{Filename}";
    public const string Checksum = Url + ".sha256";
    public const long Bytes = 49_013_351;
    const string Sha256 = "A7A25F65FAC5B4164CF2058FCCBFCFD1882C3C48AC2B76706338AE01F5073EA3";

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
