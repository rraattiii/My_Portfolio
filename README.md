# kotchuashvili.com

The .NET 10 SDK renders Blazor components to static HTML. The GitHub Pages site requires no application server. JavaScript enhances the galleries, demo and copy buttons. Downloads, installation instructions and FAQs work without it.

## Preview

Run `dotnet run` in this directory and open [localhost:6001](http://localhost:6001/). Stop the server with Ctrl+C. Run `dotnet publish -c Release -o release` to generate the same static files that GitHub Pages receives in `release/wwwroot`. This command only builds local files.

The main branch and manual deployment workflow publish through GitHub Actions. The custom domain comes from `wwwroot/CNAME`. Review locally before pushing to main. Legacy files at the root of this repository are from earlier deployments. Edit the Razor components and the assets under `wwwroot`.

## Projects and releases

Edit `Catalog.cs` for featured apps and `Archive.cs` for earlier source projects. Each slug generates its own directory with an index page. Archive entries link to the recorded revision so their instructions and screenshots still match the code. Several projects without a published interface show labeled source excerpts.

For Windows apps using GitHub Releases, leave `PublicVersion` unset while the app is unreleased. No installer is bundled with the site. When ready to distribute a public stable release, upload the installer or ZIP to the app’s GitHub Releases page, then set `PublicVersion` to the numeric version, for example `"1.0.0"`. The tag must be `v1.0.0` in that example. Keep the filename template in `Asset` in sync with the uploaded file. Enable `PublicSource` only for a public repository.

TFM Chat Logger uses the separate [public distribution repository](https://github.com/rraattiii/TFM-Chat-Logger-Releases). Keep `PublicSource` false. For each new release, update `PublicVersion` and `InstallerSha256` together. Use the lowercase SHA-256 of the verified installer, without a prefix.

For those releases the build checks the public GitHub API before displaying a link. Drafts, prereleases, missing assets, incomplete uploads, mismatched versions and incorrect pinned checksums fail the build. To disable downloads again, clear the version and rebuild. Run `dotnet run --file tests/ReleaseChecks.cs` to exercise these cases using local fixtures.

## Warband Chronicle

Warband Chronicle uses the exact GitHub prerelease pinned in `ChronicleBeta.cs`. Update its version, ZIP byte count, SHA-256 and notes after verifying the public release. The site verifies GitHub's digests for the ZIP and its two-space, LF-terminated checksum file before publishing. Other projects still require stable releases. Keep the original beta.3 ZIP and checksum at `wwwroot/downloads/warband-chronicle/`. The archive check protects both legacy URLs. Run `dotnet run --file tests/ReleaseChecks.cs` and check the exported download links.

The gallery and silent film show the built-in fictional Reed Coast example. Keep the real campaign and Native geography demonstrations private. The project crest, sample captures and map detail come from Chronicle. The paper is based on [Membeth’s CC0 parchment](https://commons.wikimedia.org/wiki/File:Pergament.2.jpg). The manuscript decoration within Chronicle comes from [The Met, 2003.493](https://www.metmuseum.org/art/collection/search/475399), public domain. The Latin subset of Alegreya retains its [font license](wwwroot/fonts/alegreya-LICENSE.txt).

## Assets

The app galleries use sample data from the project documentation. Archive images are taken from the linked public projects, including example data and source views. The site uses a custom pixel wordmark and self-hosted Inter with its OFL license. GitHub and Patreon marks come from [Simple Icons](https://simpleicons.org/).

The game covers use the original Steam artwork. The images remain the property of their respective owners.

- [Transformice](https://store.steampowered.com/app/335240/Transformice/) by Atelier 801 · [Steam banner](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/335240/library_hero.jpg), September 2019
- [Mount & Blade: Warband](https://store.steampowered.com/app/48700/Mount__Blade_Warband/) by TaleWorlds Entertainment · [Steam banner](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/48700/library_hero.jpg), September 2019
- [Spore](https://store.steampowered.com/app/17390/SPORE/) by Maxis and Electronic Arts · [Steam banner](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/17390/library_hero.jpg) and gameplay screenshots 6439, 6441 and 6444 from the Steam store. The gallery labels these as gameplay while Spore Legacy is in development.

The old screenshots in `wwwroot/images/warband/` are excluded from the site export.
