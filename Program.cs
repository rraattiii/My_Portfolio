using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using RatiKotchuashvili_Portfolio;

var exporting = args.Contains("--export");
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var root = app.Environment.WebRootPath;
var pages = new Dictionary<string, string>();
var releases = await Releases.LoadAsync(Catalog.Featured);

await using (var renderer = new HtmlRenderer(app.Services, app.Services.GetRequiredService<ILoggerFactory>()))
{
    foreach (var page in Catalog.Pages())
    {
        var parameters = ParameterView.FromDictionary(new Dictionary<string, object?>
        {
            [nameof(App.Page)] = page,
            [nameof(App.Downloads)] = releases
        });
        var html = await renderer.Dispatcher.InvokeAsync(async () =>
            (await renderer.RenderComponentAsync<App>(parameters)).ToHtmlString());

        pages.Add(page.Path, "<!DOCTYPE html>\n" + html);
    }
}

if (exporting)
{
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

app.UseFileServer();
app.UseRouting();
foreach (var (route, html) in pages)
    app.MapGet(route, () => Results.Content(html, "text/html"));
app.MapFallback("{**path}", () => Results.Content(pages["/404.html"], "text/html", statusCode: 404));
app.Run();
