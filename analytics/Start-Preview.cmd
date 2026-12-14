@echo off
setlocal
cd /d "%~dp0.."
if not exist "artifacts\site-metrics\analytics-projects.json" (
    set "EXPORT_ANALYTICS_CATALOG=1"
    dotnet publish -c Release -o artifacts/site-metrics --nologo
    if errorlevel 1 goto failed
)
echo Keep this window open while using the dashboard.
echo Open http://127.0.0.1:6013/analytics/ to see reports.
node --disable-warning=ExperimentalWarning analytics/preview.mjs
if errorlevel 1 goto failed
exit /b 0
:failed
echo Check that the preview is not already running and Node 24 is installed.
pause
exit /b 1
