# Host the account service and web app

Productivity uses Cloudflare for the installable web interface, Render for the Python account API, and Neon for PostgreSQL. The desktop and Android builds contact the account API directly. Users who want to open or install the web app should use the Cloudflare address. [Open Productivity](https://productivity.app-productivity.workers.dev)

## Deploy the backend with Neon and Render

1. Create a `productivity` database in Neon and a dedicated PostgreSQL role for the app. Follow the SQL and connection steps in the [account setup guide](https://github.com/x13-4zur3/productivity/blob/main/ACCOUNTS.md#create-the-neon-database-and-service-role).
2. In Render, create a **Blueprint** from your GitHub repository. The included `render.yaml` runs `web_pwa.py` with registration enabled.
3. In the Render service’s **Environment** settings, set `PRODUCTIVITY_DATABASE_URL` to the Neon connection string and `PRODUCTIVITY_WEB_ORIGIN` to your backend’s HTTPS origin. For the official deployment, that origin is `https://productivity-accounts.onrender.com`.
4. Deploy and open the backend’s `/api/health` endpoint. A successful response contains `"service": "productivity-accounts-v1"`. The `registration` value tells you whether self-signup is enabled.
5. Set `server` in `account-service.json` to your backend’s HTTPS address before building desktop or Android installers for your service.

```json title="JSON"
{"server": "https://your-productivity-service.onrender.com"}
```

!!! warning "Database credentials"
    Keep the database connection string in Render’s secret environment settings.

For the 1.1.0 planning features to work with accounts, use the matching server version or later. The service applies the PostgreSQL schema updates on startup. See the [Account API reference](api.md) for example health and session requests.

## Deploy the web app on Cloudflare

1. Keep `wrangler.jsonc` in the repository root and `web.js` under `cloudflare/`. Set `name` in `wrangler.jsonc` to the Cloudflare Worker’s name. The official Worker is named `productivity`.
2. In `cloudflare/web.js`, point `RENDER` at your backend. `RENDER_WEB_ORIGIN` must match the `PRODUCTIVITY_WEB_ORIGIN` value in Render.
3. In **Workers & Pages**, connect the Worker to your GitHub repository. Set the production branch to `main` or your chosen deployment branch, use the repository root, leave the build command blank, and set the deploy command to `npx wrangler deploy`.
4. Open the Worker URL after the deployment succeeds. Visit `/api/health` and `/api/account` at the Worker address. Both should return JSON. Then sign in and check that a task saves and persists after a reload.
5. If you host a fork, set the browser-page redirect destination in `web_pwa.py` to your own Worker URL. Test the Worker before deploying that redirect to Render.

The Worker serves the interface and startup screen, then forwards `/api/*` requests to Render. The Render address redirects browser pages after the service wakes up. Keep the backend address available to clients that already use it. [Cloudflare Git integration](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/) · [Render startup behavior](https://render.com/docs/free)

## Run the Python service yourself

The account service supports local or managed PostgreSQL. Follow the [full account service guide](https://github.com/x13-4zur3/productivity/blob/main/ACCOUNTS.md) for initialization, manual user creation, password resets, HTTPS, and backups.

=== "Cloudflare web app and native accounts"

    Set `PRODUCTIVITY_WEB_ORIGIN` to the origin your Worker sends to the API, such as `https://your-productivity-service.onrender.com`. Set `PORT` to the port your host expects.

    ```bash title="Shell"
    python web_pwa.py serve --host 0.0.0.0 --port "$PORT" --allow-registration
    ```

=== "Native accounts"

    Set `PORT` to the port your host expects.

    ```bash title="Shell"
    python account_server.py serve --host 0.0.0.0 --port "$PORT" --allow-registration
    ```

Use `--allow-registration` for self-signup. For an invitation-only service, omit that option and use `create-user` to add each user.
