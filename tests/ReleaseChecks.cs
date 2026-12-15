#:property PublishAot=false
#:project ../RatiKotchuashvili-Portfolio.csproj
using System.Net;
using System.Text.Json;
using RatiKotchuashvili_Portfolio;

var beta = Catalog.Featured.Single(item => item.Slug == ChronicleBeta.Slug);
if (beta.PublicVersion != ChronicleBeta.Version || beta.Version != ChronicleBeta.Version || beta.Asset is null)
    throw new Exception("Chronicle prerelease is not pinned.");
ChronicleArchive.Verify("wwwroot");
string BetaFixture(bool prerelease = true, bool draft = false, string? zip = null, string? checksum = null, long? size = null)
    => JsonSerializer.Serialize(new {
        tag_name = "v" + ChronicleBeta.Version, draft, prerelease, published_at = "2026-12-15T00:00:00Z",
        assets = new[] {
            new { state = "uploaded", size = size ?? ChronicleBeta.Bytes, browser_download_url = ChronicleBeta.Url,
                digest = "sha256:" + (zip ?? ChronicleBeta.Sha256.ToLowerInvariant()) },
            new { state = "uploaded", size = (long)ChronicleBeta.ChecksumSize, browser_download_url = ChronicleBeta.Checksum,
                digest = "sha256:" + (checksum ?? ChronicleBeta.ChecksumDigest) }
        }
    });
var current = await Releases.LoadAsync([beta], new GithubFixture { Json = BetaFixture() });
if (current[beta.Slug].Url != ChronicleBeta.Url || current[beta.Slug].Notes != ChronicleBeta.Release)
    throw new Exception("Unexpected Chronicle link.");
foreach (var badBeta in new[] { BetaFixture(false), BetaFixture(draft: true), BetaFixture(zip: "bad"),
    BetaFixture(checksum: "bad"), BetaFixture(size: 1), BetaFixture().Replace(".sha256", ".txt") })
{
    try
    {
        await Releases.LoadAsync([beta], new GithubFixture { Json = badBeta });
        throw new Exception("Invalid Chronicle prerelease accepted.");
    }
    catch (InvalidOperationException) { }
}

// Corrupt local fixtures must never pass the gate, even with a plausible sidecar.
var temp = Directory.CreateTempSubdirectory("chronicle-release-");
try
{
    var file = Path.Combine(temp.FullName, ChronicleArchive.Url.TrimStart('/'));
    Directory.CreateDirectory(Path.GetDirectoryName(file)!);
    File.Copy(Path.Join("wwwroot", ChronicleArchive.Checksum), file + ".sha256");
    using (var invalid = File.Create(file)) invalid.SetLength(ChronicleArchive.Bytes);
    try
    {
        ChronicleArchive.Verify(temp.FullName);
        throw new Exception("Accepted an altered Chronicle ZIP.");
    }
    catch (InvalidDataException) { }
    File.Copy(Path.Join("wwwroot", ChronicleArchive.Url), file, true);
    File.WriteAllText(file + ".sha256", "mismatch");
    try
    {
        ChronicleArchive.Verify(temp.FullName);
        throw new Exception("Accepted an altered Chronicle checksum.");
    }
    catch (InvalidDataException) { }
}
finally
{
    temp.Delete(recursive: true);
}
Console.WriteLine("Chronicle passed the prerelease and archive checks.");

var spore = Catalog.Featured.Single(item => item.Slug == "spore-legacy");
var preview = new GithubFixture();
var pending = await Releases.LoadAsync([spore], preview);
if (spore.PublicSource || spore.PublicVersion is not null || spore.Asset is not null || pending.Count != 0 || preview.Requested)
    throw new Exception("Spore Legacy is in development and has no public download or source.");

var tfm = Catalog.Featured.Single(item => item.Slug == "tfm-chat-logger");
if (tfm.RepositoryUrl != "https://github.com/rraattiii/TFM-Chat-Logger-Releases" || tfm.PublicSource)
    throw new Exception("TFM downloads must use the separate distribution repository.");

foreach (var project in Catalog.Featured.Where(p => p.Asset is not null))
{
    var handler = new GithubFixture();
    var unpublished = project with { PublicVersion = null };
    var empty = await Releases.LoadAsync([unpublished], handler);
    if (empty.Count != 0 || handler.Requested)
        throw new Exception("An unpublished project queried or exposed a release.");

    var published = project with { PublicVersion = "1.2.3", InstallerSha256 = null };
    var expected = $"{project.RepositoryUrl}/releases/download/v1.2.3/{project.Asset!.Replace("{version}", "1.2.3")}";
    string Fixture(bool draft = false, bool prerelease = false, string? date = "2026-04-01",
        string tag = "v1.2.3", long size = 1000, string state = "uploaded", string? asset = null, string? digest = null) =>
        JsonSerializer.Serialize(new {
            tag_name = tag, draft, prerelease, published_at = date,
            assets = new[] { new { size, state, browser_download_url = asset ?? expected, digest } }
        });

    var valid = new GithubFixture { Json = Fixture() };
    var result = await Releases.LoadAsync([published], valid);
    var interrupted = new GithubFixture { Json = Fixture(), TimeoutOnce = true };
    var retry = await Releases.LoadAsync([published], interrupted);
    if (interrupted.Calls != 2 || retry[project.Slug] != result[project.Slug])
        throw new Exception("Transient metadata failure did not recover safely.");
    var download = result[project.Slug];
    if (valid.Endpoint != $"https://api.github.com/repos/rraattiii/{project.Repo}/releases/tags/v1.2.3" ||
        download.Url != expected || download.Version != "v1.2.3" ||
        download.Notes != $"{project.RepositoryUrl}/releases/tag/v1.2.3")
        throw new Exception("Incorrect release links.");

    foreach (var rejected in new[] { Fixture(draft: true), Fixture(prerelease: true), Fixture(date: null),
        Fixture(tag: "v2.0.0"), Fixture(size: 0), Fixture(state: "starter"), Fixture(asset: expected + ".txt") })
    {
        try
        {
            await Releases.LoadAsync([published], new GithubFixture { Json = rejected });
            throw new Exception("Invalid release accepted.");
        }
        catch (InvalidOperationException) { }
    }
    var hash = new string('a', 64);
    var pinned = published with { InstallerSha256 = hash };
    await Releases.LoadAsync([pinned], new GithubFixture { Json = Fixture(digest: $"sha256:{hash}") });
    foreach (var bad in new[] { Fixture(), Fixture(digest: "sha256:" + new string('b', 64)) })
    {
        try
        {
            await Releases.LoadAsync([pinned], new GithubFixture { Json = bad });
            throw new Exception("Unverified installer accepted.");
        }
        catch (InvalidOperationException) { }
    }
    Console.WriteLine($"{project.Title} passed the download checks.");
}

sealed class GithubFixture : HttpMessageHandler
{
    public bool Requested => Calls > 0;
    public int Calls { get; private set; }
    public bool TimeoutOnce { get; init; }
    public string? Endpoint { get; private set; }
    public string Json { get; init; } = "";
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
    {
        if (++Calls == 1 && TimeoutOnce) throw new TaskCanceledException();
        Endpoint = request.RequestUri?.AbsoluteUri;
        return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(Json) });
    }
}
