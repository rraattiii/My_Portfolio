using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using System.Security.Cryptography;
using RatiKotchuashvili_Portfolio;

var exporting = args.Contains("--export");
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var root = app.Environment.WebRootPath;
// Keep existing browsers from reusing a previous layout with the new markup.
using var styles = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
foreach (var sheet in new[] { "app.css", "chronicle.css" })
    styles.AppendData(await File.ReadAllBytesAsync(Path.Combine(root, "css", sheet)));
var styleVersion = Convert.ToHexStringLower(styles.GetHashAndReset())[..16];
var pages = new Dictionary<string, string>();
ChronicleBeta.Verify(root);
var releases = await Releases.LoadAsync(Catalog.Featured);

await using (var renderer = new HtmlRenderer(app.Services, app.Services.GetRequiredService<ILoggerFactory>()))
{
    foreach (var page in Catalog.Pages())
    {
        var parameters = ParameterView.FromDictionary(new Dictionary<string, object?>
        {
            [nameof(App.Page)] = page,
            [nameof(App.StyleVersion)] = styleVersion,
            [nameof(App.Downloads)] = releases
        });
        var html = await renderer.Dispatcher.InvokeAsync(async () =>
            (await renderer.RenderComponentAsync<App>(parameters)).ToHtmlString());

        pages.Add(page.Path, "<!DOCTYPE html>\n" + html);
    }
}

if (exporting)
{
    // Optional input for the analytics build. Keep this outside the Pages upload.
    if (Environment.GetEnvironmentVariable("EXPORT_ANALYTICS_CATALOG") == "1")
    {
        var projects = Catalog.Featured.Concat(Catalog.Archive).Select(item =>
        {
            var release = item.Slug == ChronicleBeta.Slug
                ? new Download(ChronicleBeta.Version, ChronicleBeta.Url, "")
                : releases.GetValueOrDefault(item.Slug);
            return new {
                id = item.Slug, name = item.Title, cover = item.Cover,
                version = release?.Version.TrimStart('v'), url = release?.Url
            };
        });
        await File.WriteAllTextAsync(Path.Combine(root, "..", "analytics-projects.json"),
            System.Text.Json.JsonSerializer.Serialize(projects));
    }

    var ns = (System.Xml.Linq.XNamespace)"http://www.sitemaps.org/schemas/sitemap/0.9";
    var sitemap = new System.Xml.Linq.XElement(ns + "urlset", pages.Keys.Where(p => p.EndsWith('/'))
        .Select(p => new System.Xml.Linq.XElement(ns + "url",
            new System.Xml.Linq.XElement(ns + "loc", "https://kotchuashvili.com" + p))));
    sitemap.Save(Path.Combine(root, "sitemap.xml"));
    foreach (var (url, html) in pages)
    {
        var name = url.EndsWith('/') ? url + "index.html" : url;
        var file = Path.Combine(root, name.TrimStart('/'));
        Directory.CreateDirectory(Path.GetDirectoryName(file)!);
        await File.WriteAllTextAsync(file, html);
    }
    Console.WriteLine($"Rendered {pages.Count} pages in {root}");
    return;
}

var files = new FileServerOptions();
var types = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
types.Mappings[".sha256"] = "text/plain";
files.StaticFileOptions.ContentTypeProvider = types;
app.UseFileServer(files);
app.UseRouting();
foreach (var (route, html) in pages)
    app.MapGet(route, () => Results.Content(html, "text/html"));
app.MapFallback("{**path}", () => Results.Content(pages["/404.html"], "text/html", statusCode: 404));
app.Run();
