# Account API reference

Use these read-only endpoints to check your deployment and verify its browser session behavior. Replace the example web address with your own Worker origin if you host a fork.

## Check service health

`GET /api/health`

This endpoint accepts requests without a session. It returns HTTP `200` when the account service responds successfully.

=== "cURL"

    ```bash title="Check health"
    curl --fail-with-body --silent --show-error \
      https://productivity.app-productivity.workers.dev/api/health
    ```

=== "Python"

    ```python title="Check health"
    import json
    from urllib.request import urlopen

    origin = "https://productivity.app-productivity.workers.dev"
    with urlopen(f"{origin}/api/health", timeout=30) as response:
        print(json.load(response))
    ```

```json title="Example response"
{
  "service": "productivity-accounts-v1",
  "registration": true
}
```

| Response field | Type | Description |
| --- | --- | --- |
| `service` | string | Protocol identifier. Compatible clients expect `productivity-accounts-v1`. |
| `registration` | boolean | Whether the server allows users to create their own accounts. |

!!! note "On-demand hosting"
    A sleeping Render service can take time to respond. See [hosting and deployment checks](hosting.md#deploy-the-web-app-on-cloudflare) if the web app stays on its startup screen.

## Check the browser session

`GET /api/account`

On the web deployment, this endpoint returns HTTP `200` with the account status. A fresh request without a browser session returns `null` for `username` and `workspace`.

=== "cURL"

    ```bash title="Check anonymous account status"
    curl --fail-with-body --silent --show-error \
      https://productivity.app-productivity.workers.dev/api/account
    ```

=== "Python"

    ```python title="Check anonymous account status"
    import json
    from urllib.request import urlopen

    origin = "https://productivity.app-productivity.workers.dev"
    with urlopen(f"{origin}/api/account", timeout=30) as response:
        print(json.load(response))
    ```

| Response field | Type | Description |
| --- | --- | --- |
| `server` | string | The configured HTTPS account service origin. |
| `defaultServer` | string | The default account service origin for this web deployment. |
| `username` | string or null | Username associated with the current browser session. |
| `workspace` | string or null | Workspace identifier associated with that session. |

!!! tip "Check a signed-in session"
    Open this endpoint in the same browser where you signed in to Productivity. The browser sends the session cookie automatically.

For deployment configuration and registration settings, see [Host the account service](hosting.md).

## Deployment settings

| Setting | Required for | Value |
| --- | --- | --- |
| `PRODUCTIVITY_DATABASE_URL` | Account service | PostgreSQL connection string for the app. Store it as a secret. |
| `PRODUCTIVITY_WEB_ORIGIN` | Web-enabled account service | HTTPS origin supplied by the Worker when forwarding account requests. |
| `PORT` | Managed host | The port the host supplies to the Python service. |

!!! warning "Keep credentials server-side"
    Set database credentials through the host’s secret settings. The web client only needs the account service’s public HTTPS endpoints.
