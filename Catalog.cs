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
        yield return new("/", $"{Name} — Independent Developer",
            "I build tools for the games I play. Explore TFM Chat Logger, Warband Chronicle and my other projects.");
        yield return new("/projects/", "All projects", "Browse my Windows apps, game companions, web projects and developer tools.");
        foreach (var project in Featured.Concat(Archive))
            yield return new(project.Path, project.Title, project.Summary, project);
        yield return new("/404.html", "Page not found", "This page could not be found.");
    }

    public static readonly Project[] Featured =
    [
        new("tfm-chat-logger", "TFM Chat Logger", "TFM-Chat-Logger-Releases",
            "Save your Transformice chat in a searchable journal on your PC. Find old conversations and bookmark messages.",
            "Windows 11 x64", "Download pending",
            [
                "Search by player or phrase, then narrow the results by date, channel or conversation.",
                "Bookmark a message to return to it later. Correct any text the reader misinterprets.",
                "Pause or resume from the system tray and choose how long to keep your history.",
                "Keep the journal on your PC. Saving private messages is off by default."
            ],
            [
                "Download the installer from GitHub Releases. It’s unsigned, so Windows may show a warning. You can verify the SHA-256 checksum in the release notes.",
                "Run Setup and follow the prompts. The installer includes the text reader and runtime.",
                "Open TFM Chat Logger from the Start menu. Review the capture prompt and choose whether to allow recording.",
                "Start Transformice and keep the chat panel visible. Recording pauses when you minimize the game."
            ],
            [
                new("tfm/journal.png", "Conversation journal with sample messages and bookmarks"),
                new("tfm/journal-filters.png", "Search and channel filters"),
                new("tfm/settings.png", "Recording and privacy settings")
            ],
            Cover: "transformice.jpg", Asset: "TFMChatLogger-{version}-win-x64-Setup.exe",
            PublicSource: false, PublicVersion: "1.0.0",
            InstallerSha256: "e98b55221ca07c37f020245308bee5e90d9ed73f2bbdcdf6d96f812e49cddb7e",
            Note: "This unofficial app uses optical character recognition (OCR) to read visible chat, including whispers. It can miss messages or misread names. The reader is tuned for English."),

        new("warband-chronicle", "Warband Chronicle", "WARBAND-CHRONICLE",
            "Turn your Mount & Blade: Warband saves into a campaign journal. Track your army, gold and alliances over time.",
            "Windows x64", "First release pending",
            [
                "Compare two saves to see who joined your company, what you spent and how your character changed.",
                "Review troop counts, prisoners and weekly wages alongside the gold in your treasury.",
                "Follow wars and truces, track changes in your standing with lords and see who holds each settlement.",
                "Revisit finished quests and current objectives. Your campaign stays offline and the app leaves saves unchanged."
            ],
            [
                "Use Download for Windows to get WarbandChronicle-win-x64.zip from GitHub Releases.",
                "Right-click the ZIP and choose Extract All. Keep the Assets and Licenses folders beside the program.",
                "Open WarbandChronicle.exe, choose Import Save and select your Native campaign’s .sav file.",
                "Import another save after your next session to compare the two entries."
            ],
            [
                new("warband/chronicle.jpg", "Campaign timeline and changes between two saves"),
                new("warband/character.jpg", "Character skills, renown and experience"),
                new("warband/army.jpg", "Troops, prisoners and weekly wages"),
                new("warband/treasury.jpg", "Gold and expenses over five saves"),
                new("warband/realm.jpg", "Diplomatic relations between kingdoms"),
                new("warband/quests.jpg", "Active and completed quests")
            ],
            Cover: "warband.jpg", Asset: "WarbandChronicle-win-x64.zip",
            Note: "This unofficial companion requires a single-player save from Mount & Blade: Warband Native 1.174. Modded campaigns aren’t supported.")
    ];
}
