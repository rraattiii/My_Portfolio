# Strelok site analytics

Open [Analytics](https://kotchuashvili.com/analytics/) and sign in with strelokish@gmail.com. The website stays on GitHub Pages. The private dashboard and its data live on Cloudflare. Only browsers that choose **Allow** in the website footer contribute to the reports. Nothing runs inside the downloadable applications.

## Using the preview

Double-click [Start-Preview.cmd](Start-Preview.cmd) when the preview is stopped. It uses Node 24 and the last local site export. If the export is missing, the launcher builds it with .NET 10, including the existing online release check. Stop the preview with Ctrl+C in its terminal.

- [Dashboard](http://127.0.0.1:6013/analytics/) opens with generated, illustrative numbers. Select a total to change the chart. Pick a range and Daily, Weekly or Monthly, then open the figures below the chart for exact values. Project, traffic source and country names filter the report.
- [Local activity](http://127.0.0.1:6013/analytics/?data=local) uses a separate SQLite database. Visit the [test site](http://127.0.0.1:6012/?utm_source=reddit), select **Allow** in the footer, visit a project, then refresh the report. Download links and Patreon links still perform their ordinary actions. Local country is unknown.
- [Turn off](http://127.0.0.1:6012/) in the footer removes the browser ID. DNT or Global Privacy Control prevents collection. Visitors who decline, clear storage or block JavaScript may be missing from the totals.

Local servers bind only to 127.0.0.1. Local preview access is limited to this computer, with no email sign-in. Other people or software with access to this computer can open it. The local database stays in `.build/local.sqlite`. The fixture database exists in memory only. Neither preview mode connects to production data.

## Definitions

- Visitors count distinct consenting browser IDs for the selected period, including an activity event when a page view is missing. They are an estimate of people. IDs last 30 days. Totals are deduplicated across time buckets and projects.
- A project gets credit for activity on its detail page or for a direct download click on the homepage or project index. General Patreon clicks are site-wide. Project-page Patreon clicks also count for that project.
- Requests count clicks on the exact catalog release URLs. Version labels come from the same release selection as the website. Repeated requests are counted. Conversion is unique browsers requesting a download divided by unique visitors in the current selection. Source and country rows use the same calculation.
- Downloads outside the website, finished transfers, installs and activity before measurement are unknown. Spore Legacy and archive projects have no download targets.
- Sessions retain a broad traffic-source category for 30 minutes in the tab. Known utm_source tags such as reddit, google and taleworlds take precedence. The collector stores no full URLs, raw referrers, IP addresses or user-agent strings. Hosting providers may process network metadata separately.
- Time buckets use Asia/Tbilisi, with Monday as the first day of the week. Events expire after 180 days. Zero-activity days are shown. The oldest and newest displayed weeks and months can be partial.

## Rebuild and test

Run from the website root in PowerShell. No npm packages are required for local use.

```powershell
$env:EXPORT_ANALYTICS_CATALOG = '1'
dotnet publish -c Release -o artifacts/site-metrics --nologo
node analytics/prepare.mjs
node --test analytics/tests/metrics.test.mjs
node analytics/preview.mjs
```

The optional .NET export writes a separate project manifest above wwwroot. Preparation produces a separate instrumented copy in `analytics/.build/site`. The isolated browser script posts to the event endpoint after consent. It never intercepts or redirects a download.

## Production

The [Cloudflare Access application](https://developers.cloudflare.com/workers/configuration/cloudflare-access/) must protect `strelok-analytics.strelok933.workers.dev/analytics` and all child paths with a single allow rule for the owner email. The Worker also checks the authenticated address against `OWNER_EMAIL` before serving any dashboard file or report. Keep the Worker free of static asset bindings so every report request goes through this check. Sample mode is unavailable on the Worker.

`/event` accepts website POSTs. The site uses only the public collector URL. Secrets, database files, diagnostic data and private reports never belong in GitHub Pages. The Pages workflow checks and uploads only `analytics/.build/pages`, which contains a redirect for `/analytics/`. To pause new collection from the website, clear `STATS_ENDPOINT` in the workflow and redeploy. This also removes the redirect. The [direct dashboard link](https://strelok-analytics.strelok933.workers.dev/analytics/) remains available to the owner.

After changing projects or release versions, rebuild the site export as above. Update the Worker before publishing the corresponding site change. From the repository root, with a signed-in Wrangler and a local `analytics/wrangler.jsonc` copied from the example with the correct D1 database ID, run

```powershell
$env:STATS_ENDPOINT = 'https://strelok-analytics.strelok933.workers.dev/event'
node analytics/prepare.mjs --cloud
node analytics/check-pages.mjs
node --test analytics/tests/metrics.test.mjs
Set-Location analytics
npx wrangler d1 migrations apply strelok-analytics --remote
npx wrangler deploy
```

Check that opening the dashboard and its report signed out requires sign-in. Confirm the owner can load the report and the public event endpoint still accepts website activity. The daily cleanup runs at 00:10 in Tbilisi.

Counts are estimates. Public events can include bots or fabricated requests. Monitor [Worker requests](https://developers.cloudflare.com/workers/platform/pricing/) and [D1 reads and writes](https://developers.cloudflare.com/d1/platform/pricing/). Reports query the selected date window for each breakdown, so large ranges and frequent refreshes increase read use.
