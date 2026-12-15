namespace RatiKotchuashvili_Portfolio;

public record SitePage(string Path, string Title, string Description, Project? Project = null);
public record Shot(string File, string Caption);
public record Project(
    string Slug, string Title, string Repo, string Summary, string Platform,
    string Version, string[] Features, string[] Steps, Shot[] Shots,
    string? Cover = null, string? Asset = null, string? PublicVersion = null,
    bool PublicSource = true, string? Note = null, string? Revision = null,
    string? InstallerSha256 = null)
{
    public string Path => $"/projects/{Slug}/";
    public string RepositoryUrl => $"{Catalog.GitHub}/{Repo}";
    public string SourceUrl => Revision is null ? RepositoryUrl : $"{RepositoryUrl}/tree/{Revision}";
}

public static partial class Catalog
{
    public const string Name = "Strelok";
    public const string CopyrightHolder = "Rati Kotchuashvili";
    public const string GitHub = "https://github.com/rraattiii";
    public const string IdeasEmail = "strelokish@gmail.com";
    public static string GmailComposeUrl => $"https://mail.google.com/mail/?view=cm&fs=1&to={Uri.EscapeDataString(IdeasEmail)}";
    public const string Patreon = "https://www.patreon.com/cw/Strelok933";

    public static IEnumerable<SitePage> Pages()
    {
        yield return new("/", $"{Name} — Tools for Transformice, Warband and Spore",
            "I build tools for the games I play. TFM Chat Logger and Warband Chronicle are available for Windows. Spore Legacy is in development.");
        yield return new("/projects/", "All projects", "My game tools, earlier websites and programming projects.");
        foreach (var project in Featured.Concat(Archive))
            yield return new(project.Path, project.Title, project.Summary, project);
        yield return new("/404.html", "Page not found", "This page could not be found.");
    }

    public static readonly Project[] Featured =
    [
        new("tfm-chat-logger", "TFM Chat Logger", "TFM-Chat-Logger-Releases",
            "I made this to look up old Transformice messages. It keeps a chat log on your PC that you can search by player or phrase.",
            "Windows 11 x64", "Download pending",
            [
                "If you only remember part of a conversation, try a player’s name and narrow the results by date or channel.",
                "You can bookmark a line or correct a word the logger misread.",
                "Pause recording from the system tray. In Settings, choose how long to keep messages.",
                "Private messages are left out of your saved history by default."
            ],
            [
                "Download the Windows installer. It’s unsigned, so Windows may show a warning. The release notes include the SHA-256 checksum.",
                "Run Setup. The installer includes everything the logger needs.",
                "Open TFM Chat Logger from the Start menu. Read the capture notice and choose whether to allow recording.",
                "Keep the chat panel visible in Transformice. Recording can continue in the background and pauses when you minimize the game."
            ],
            [
                new("tfm/journal.png", "Conversation journal with sample messages and bookmarks"),
                new("tfm/journal-filters.png", "Search and channel filters"),
                new("tfm/settings.png", "Recording and privacy settings")
            ],
            Cover: "transformice.jpg", Asset: "TFMChatLogger-{version}-win-x64-Setup.exe",
            PublicSource: false, PublicVersion: "1.0.0",
            InstallerSha256: "e98b55221ca07c37f020245308bee5e90d9ed73f2bbdcdf6d96f812e49cddb7e",
            Note: "This unofficial tool reads text from the game window using OCR. It can read visible whispers even when it isn’t saving them. It works best in English and can miss lines or misread names."),

        new(ChronicleBeta.Slug, "Warband Chronicle", "WARBAND-CHRONICLE",
            "A journal for Mount & Blade: Warband. Pick two saves to see which castles changed hands and how many troops you gained or lost.",
            "Windows x64", ChronicleBeta.Version, [], [], [],
            Cover: "warband.jpg", Asset: "WarbandChronicle-{version}-win-x64.zip",
            PublicVersion: ChronicleBeta.Version, InstallerSha256: ChronicleBeta.Sha256.ToLowerInvariant()),

        new("spore-legacy", "Spore Legacy", string.Empty,
            "I’m working on a way to browse old Spore creations without opening the game.",
            "Windows", "In development",
            [
                "Find a creature by its picture, even if you’ve forgotten its name.",
                "Compare two creations side by side.",
                "Bookmark the ones you want to come back to."
            ],
            [],
            [
                new("spore/chase.jpg", "Spore gameplay · A chase in the Creature Stage"),
                new("spore/encounter.jpg", "Spore gameplay · Two creatures meet in a clearing"),
                new("spore/tribes.jpg", "Spore gameplay · A performance in the Tribal Stage")
            ],
            Cover: "spore.jpg", PublicSource: false)
    ];
}
