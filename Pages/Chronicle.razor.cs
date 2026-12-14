using Microsoft.AspNetCore.Components;

namespace RatiKotchuashvili_Portfolio.Pages;

public partial class Chronicle
{
    [Parameter, EditorRequired] public Project Item { get; set; } = default!;
    string Issues => $"{Item.RepositoryUrl}/issues";
    static readonly string Template = $"""
        Warband Chronicle version: {ChronicleBeta.Version}
        Warband version:
        Game module:
        Windows version:
        What happened:
        What you expected:
        Steps to reproduce:
        """;

    record Plate(string Key, string Title, string Description, string Alt)
    {
        public string Full => $"/images/chronicle/{Key}-1920.webp";
        public string Thumb => $"/images/chronicle/{Key}-576.webp";
    }

    static readonly Plate[] Plates =
    [
        new("atlas", "Historical Atlas", "Select a town and trace its rulers through your saves.",
            "A political map with Longwater selected and a timeline of five saves."),
        new("chronicle", "Campaign journal", "Revisit a change of allegiance or see how much gold you gained or lost.",
            "The journal records Longwater joining the Reed Coast and compares two treasury balances."),
        new("character", "Your character", "Follow levels, experience and attributes over time.",
            "Marin of Westmere’s character sheet with level, experience and attributes."),
        new("army", "Army & morale", "Check troops, wounded soldiers, wages, morale and estimated food supplies.",
            "The company ledger compares morale, wages and party size with the previous save."),
        new("council", "Royal Council", "Compare vassals, their holdings and your relations with them.",
            "A register of the Green March’s vassals and the land they hold."),
        new("settlements", "Settlements", "Look up a settlement’s kingdom, owner and prosperity.",
            "A table of towns, castles and villages with their current holders."),
        new("comparison", "Two dates, two maps", "See where political control differs between two saves.",
            "Side-by-side political maps of the Reed Coast on 1 May and 25 May."),
        new("portrait", "Campaign exports", "Save an illustrated portrait or make a printable campaign book.",
            "A campaign portrait preview with a map, milestones and the largest company recorded.")
    ];

    static readonly (string Question, string Answer)[] Questions =
    [
        ("Is Warband Chronicle free?", "Yes. No payment, membership or account is required."),
        ("Does it change my original saves?", "No. It reads the files and writes to its own history. Optional backup copies are stored separately."),
        ("Does it need to run while I play?", "Only for automatic recording. For manual imports you can open Chronicle after you finish playing."),
        ("Can I import an existing campaign?", "Yes. Choose Find my saves and select a Native 1.174 single-player save. Start with the oldest one you want to include."),
        ("Can one save recover my full history?", "No. It gives you one entry. Chronicle can only compare the saves you still have or recorded earlier."),
        ("Does it support mods?", "This beta supports unmodified Native saves only."),
        ("What about Viking Conquest or Napoleonic Wars?", "Neither expansion is supported."),
        ("Can I keep several campaigns?", "Yes. Use Manage campaigns to switch between journals. Check the campaign before adding a save."),
        ("How does automatic recording work?", "In Settings, choose Automatically record saves and set up recording. Chronicle watches numbered slots while running, even in the tray. Review waiting copies before adding them. Pauses, fast overwrites and a full queue can leave gaps."),
        ("Where are backups stored?", @"By default in %LOCALAPPDATA%\Warband Chronicle\Backups\Chronicle-Recovery. You can choose a different backup folder in Advanced settings."),
        ("What if I reload an older save?", "Choose the earlier entry you continued from. If you’re unsure, keep a separate timeline. A later date alone can’t tell Chronicle which path you played."),
        ("Can I restore a backup?", "In Backups, choose Verify backup, then Export a copy to a separate folder. Chronicle won’t put it into the game for you. Never replace an occupied slot. In-game loading hasn’t been verified."),
        ("Can I export my campaign?", "Use Menu → Export for a printable book, an illustrated PNG or a map comparison. Check names, notes and map labels before sharing."),
        ("Does it work offline?", "Yes. After downloading, you can import saves, explore the example and export records without an internet connection."),
        ("Does it run on Linux?", "There’s no supported Linux build. This download is for Windows x64."),
        ("Why might Windows show a warning?", "The beta executable is unsigned. If you’re unsure, stop. Keep Windows protection enabled and check the source and checksum."),
        ("How do I report a problem?", "Use the GitHub link or email below. Include the versions and steps to reproduce it. You don’t need to send a save."),
        ("How do I uninstall it?", @"Turn off Start with Windows, choose Exit Chronicle, then delete the extracted program folder. To erase your history, first copy anything you want to keep, including backups, then remove %LOCALAPPDATA%\Warband Chronicle. Custom backups and exports stay where you put them. Leave your Warband save folder alone.")
    ];
}
