# kotchuashvili.com

The .NET 10 SDK renders Blazor components to static HTML. The GitHub Pages site requires no application server. Only the screenshot viewer uses JavaScript.

## Preview

Run `dotnet run` in this directory and open [localhost:6001](http://localhost:6001/). Stop the server with Ctrl+C. Run `dotnet publish -c Release -o release` to generate the same static files that GitHub Pages receives in `release/wwwroot`. This command only builds local files.

The main branch and manual deployment workflow publish through GitHub Actions. The custom domain comes from `wwwroot/CNAME`. Review locally before pushing to main. Legacy files at the root of this repository are from earlier deployments. Edit the Razor components and the assets under `wwwroot`.

## Projects and releases

Edit `Catalog.cs` for featured apps and `Archive.cs` for earlier source projects. Each slug generates its own directory with an index page. Archive entries link to the recorded revision so their instructions and screenshots still match the code. Several projects without a published interface show labeled source excerpts.

For each Windows app, leave `PublicVersion` unset while the app is unreleased. No installer is bundled with the site. When ready to distribute a public stable release, upload the installer or ZIP to the app’s GitHub Releases page, then set `PublicVersion` to the numeric version, for example `"1.0.0"`. The tag must be `v1.0.0` in that example. Keep the filename template in `Asset` in sync with the uploaded file. Enable `PublicSource` only for a public repository.

TFM Chat Logger uses the separate [public distribution repository](https://github.com/rraattiii/TFM-Chat-Logger-Releases). Keep `PublicSource` false. For each new release, update `PublicVersion` and `InstallerSha256` together. Use the lowercase SHA-256 of the verified installer, without a prefix.

The build checks the public GitHub API before displaying a link. Drafts, prereleases, missing assets, incomplete uploads, mismatched versions and incorrect pinned checksums fail the build. To disable downloads again, clear the version and rebuild. Run `dotnet run --file tests/ReleaseChecks.cs` to exercise these cases using local fixtures.

## Assets

The app galleries use sample data from the project documentation. Archive images are taken from the linked public projects, including example data and source views. Inter and Space Grotesk are self-hosted with their OFL licenses. GitHub and Patreon marks come from [Simple Icons](https://simpleicons.org/).

The featured cards use the games’ original Steam library artwork. The images remain the property of their respective owners.

- [Transformice](https://store.steampowered.com/app/335240/Transformice/) by Atelier 801 · [Steam banner](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/335240/library_hero.jpg), September 2019
- [Mount & Blade: Warband](https://store.steampowered.com/app/48700/Mount__Blade_Warband/) by TaleWorlds Entertainment · [Steam banner](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/48700/library_hero.jpg), September 2019
