# Strelok site analytics

This is a local preview. The normal GitHub Pages workflow serves the uninstrumented website. No dashboard assets, test data or database are in the public site. Nothing runs inside an application.

## Using the preview

Double-click [Start-Preview.cmd](Start-Preview.cmd) when the preview is stopped. It uses Node 24 and the last local site export. If the export is missing, the launcher builds it with .NET 10, including the existing online release check. Stop the preview with Ctrl+C in its terminal.

- [Dashboard](http://127.0.0.1:6013/analytics/) opens with generated, illustrative numbers. Select a total to change the chart. Pick a range and Daily, Weekly or Monthly, then open the figures below the chart for exact values. Project, traffic source and country names filter the report.
- [Local activity](http://127.0.0.1:6013/analytics/?data=local) uses a separate SQLite database. Visit the [test site](http://127.0.0.1:6012/?utm_source=reddit), select **Allow** in the footer, visit a project, then refresh the report. Download links and Patreon links still perform their ordinary actions. Local country is unknown.
- [Turn off](http://127.0.0.1:6012/) in the footer removes the browser ID. DNT or Global Privacy Control prevents collection. Visitors who decline, clear storage or block JavaScript may be missing from the totals.

Local servers bind only to 127.0.0.1. Local preview access is limited to this computer, with no email sign-in. Other people or software with access to this computer can open it. The local database stays in `.build/local.sqlite`. The fixture database exists in memory only. The owner address for a future protected deployment is strelokish@gmail.com.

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

## Hosting design for a future review

No cloud resources were created. The hosted entry in `worker.mjs` expects a D1 binding named DB and a Cloudflare Access identity for the designated email. It rejects missing or mismatched identities before serving the dashboard, JavaScript, styles or reports. The production entry has no sample mode. Local preview code is a separate entry point.

A possible setup keeps GitHub Pages and uses a workers.dev hostname. Protect the entire /analytics path with an owner-only [Cloudflare Access policy](https://developers.cloudflare.com/workers/configuration/cloudflare-access/). Keep /event available for website POSTs. The Worker reads ctx.access directly without an assets binding. Test the policy and sign-in on the real hostname before enabling collection. The account, Access application and Worker have not been configured or tested remotely.

The example Wrangler settings describe the owner, database binding, SQL migrations and daily retention job. Generate the production bundle with a verified HTTPS STATS_ENDPOINT ending in /event and `node analytics/prepare.mjs --cloud`. Only the generated site subdirectory belongs in Pages. Never upload the parent directory. The existing workflow does not perform this step. Rebuild the collector and website together when versions change.

Review collection consent and retention before enabling public statistics. Public click reports are estimates and may include bots. Set appropriate request limits before public exposure. Monitor [Worker requests](https://developers.cloudflare.com/workers/platform/pricing/) and [D1 reads and writes](https://developers.cloudflare.com/d1/platform/pricing/). Reports query the selected date window for each breakdown, so large ranges or frequent refreshes increase read use.
