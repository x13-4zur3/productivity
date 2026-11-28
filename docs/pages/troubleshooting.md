# Troubleshooting

## The Windows app does not open

1. Open **Productivity** from Start after Setup finishes.
2. If the app reports a missing runtime, install the [Evergreen WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/#download) and reopen it. Keep .NET Framework 4.8 or newer available through Windows Update.
3. If Productivity is already running and the window is missing, choose **Exit Productivity** from Start, then open it again.

When testing 1.1.0 from source, you can start with the system title bar. Close Productivity first and run `py -3 app.py --system-title-bar`.

## The web app is still connecting

Open the [Cloudflare web app](https://productivity.app-productivity.workers.dev) to see the Productivity loading screen. The free Render service can sleep after 15 minutes of inactivity. It usually takes about a minute to wake up. Select **Try again** if it appears. [Render free-tier behavior](https://render.com/docs/free)

If you launch from an old Render home-screen icon, [install the web app again from Cloudflare](install.md#web). A direct Render link can show Render’s startup screen before it redirects.

## The web app shows a JSON error before sign-in

Open the service checks below. The health check should return JSON containing `"service": "productivity-accounts-v1"`. The account check should return JSON with `"username": null` in a signed-out window. [Health check](https://productivity.app-productivity.workers.dev/api/health) · [Account check](https://productivity.app-productivity.workers.dev/api/account)

If you host your own copy and both routes return empty 404 responses, verify the deployment includes `wrangler.jsonc` and `cloudflare/web.js`. Redeploy from the repository root so the Worker forwards `/api/*` requests. [Cloudflare deployment steps](hosting.md#deploy-the-web-app-on-cloudflare)

## Sign-in takes a while in the desktop or Android app

The first connection after the service has been idle may take about a minute. If it keeps failing, check the account service address in **Settings → Account**. [Account setup](accounts.md#create-an-account-or-sign-in)

## My journal or tasks look empty

Check whether you are signed in or using the local workspace. To see local entries, choose **Settings → Account → Use local data**. If you installed on a new computer, sign in to the account you previously used or restore a backup of the local database. [Database locations and backup steps](accounts.md#back-up-your-local-workspace)

## NSIS cannot find the compiler or a file

Install standard NSIS 3.11 or newer. Pass its full path with `--makensis` if Python cannot find it. If an older copy fails while looking for the AMD64 setup stub or WebView2 file, use the packaging scripts from [the v1.1.0 tag](https://github.com/x13-4zur3/productivity/tree/v1.1.0/packaging/windows).

## Report an issue

Include your operating system, Productivity version, and the error text. Remove account passwords, database connection strings, and private journal content before posting. [GitHub Issues](https://github.com/x13-4zur3/productivity/issues)
