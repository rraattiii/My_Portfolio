using System.Text.Json;

namespace RatiKotchuashvili_Portfolio;

public record Download(string Version, string Url, string Notes);

public static class Releases
{
    // A public release AND an explicit version in the catalog are required.
    // The browser never contacts the API and private assets cannot be selected.
    public static async Task<Dictionary<string, Download>> LoadAsync(IEnumerable<Project> projects, HttpMessageHandler? handler = null)
    {
        var downloads = new Dictionary<string, Download>();
        using var http = new HttpClient(handler ?? new HttpClientHandler()) { Timeout = TimeSpan.FromSeconds(30) };
        http.DefaultRequestHeaders.UserAgent.ParseAdd("kotchuashvili-site/1.0");

        if (handler is null && Environment.GetEnvironmentVariable("GITHUB_ACTIONS") == "true" &&
            Environment.GetEnvironmentVariable("SITE_RELEASE_LOOKUP") is { Length: > 0 } token)
            http.DefaultRequestHeaders.Authorization = new("Bearer", token);

        foreach (var project in projects)
        {
            if (project.PublicVersion is not { } version || project.Asset is null) continue;
            var tag = $"v{version}";
            var release = $"{project.RepositoryUrl}/releases";
            var name = project.Asset.Replace("{version}", version);
            var url = $"{release}/download/{tag}/{name}";
            var endpoint = $"https://api.github.com/repos/rraattiii/{project.Repo}/releases/tags/{tag}";
            string json;
            try
            {
                json = await http.GetStringAsync(endpoint);
            }
            catch (Exception ex) when (ex is TaskCanceledException or HttpRequestException
                   { StatusCode: null or System.Net.HttpStatusCode.RequestTimeout or >= System.Net.HttpStatusCode.InternalServerError })
            {
                // Retry the read once. Never relax version, publication or checksum checks.
                await Task.Delay(TimeSpan.FromSeconds(2));
                json = await http.GetStringAsync(endpoint);
            }
            // Only this exact Chronicle prerelease is allowed. Both files must match.
            var beta = project.Slug == ChronicleBeta.Slug && version == ChronicleBeta.Version;
            if (beta && (url != ChronicleBeta.Url || project.InstallerSha256 != ChronicleBeta.Sha256.ToLowerInvariant()
                || !IsPublicAsset(json, tag, ChronicleBeta.Checksum, ChronicleBeta.ChecksumDigest, true, ChronicleBeta.ChecksumSize)))
                throw new InvalidOperationException("Missing or mismatched Chronicle prerelease checksum.");
            if (!IsPublicAsset(json, tag, url, project.InstallerSha256, beta, beta ? ChronicleBeta.Bytes : null))
                throw new InvalidOperationException($"Missing or mismatched release asset for {project.Title} {tag}");
            downloads.Add(project.Slug, new(tag, url, $"{release}/tag/{tag}"));
        }
        return downloads;
    }

    public static bool IsPublicAsset(string json, string tag, string url, string? expectedSha256 = null,
        bool prerelease = false, long? bytes = null)
    {
        using var document = JsonDocument.Parse(json);
        var data = document.RootElement;
        return data.GetProperty("tag_name").GetString() == tag
            && !data.GetProperty("draft").GetBoolean()
            && data.GetProperty("prerelease").GetBoolean() == prerelease
            && data.GetProperty("published_at").ValueKind == JsonValueKind.String
            && data.GetProperty("assets").EnumerateArray().Any(asset =>
                asset.GetProperty("state").GetString() == "uploaded"
                && asset.GetProperty("size").GetInt64() > 0
                && (bytes is null || asset.GetProperty("size").GetInt64() == bytes)
                && asset.GetProperty("browser_download_url").GetString() == url
                && (expectedSha256 is null || (asset.TryGetProperty("digest", out var digest)
                    && digest.GetString() == $"sha256:{expectedSha256}")));
    }
}
