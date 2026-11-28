const RENDER = "https://productivity-accounts.onrender.com";
const RENDER_WEB_ORIGIN = RENDER;
const PAGES = new Set(["/", "/index.html", "/journal", "/todos", "/calendar"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return proxyApi(request, url);

    if (!PAGES.has(url.pathname) || request.method !== "GET") {
      return env.ASSETS.fetch(request);
    }

    const page = await env.ASSETS.fetch(new Request(new URL("/", url)));
    if (!page.ok) return page;

    return new HTMLRewriter()
      .on("head", { element(head) { head.append(WEB_HEAD, { html: true }); } })
      .on('script[src="/app.js"]', { element(script) { script.remove(); } })
      .on("body", {
        element(body) {
          body.setAttribute("data-web-starting", "");
          body.prepend(STARTUP, { html: true });
        },
      })
      .transform(page);
  },
};

function apiError(status, message) {
  return Response.json({ error: message }, {
    status, headers: { "Cache-Control": "no-store" },
  });
}

async function proxyApi(request, url) {
  const headers = new Headers(request.headers);
  const origin = headers.get("Origin");
  const readOnly = request.method === "GET" || request.method === "HEAD";
  if ((origin !== null && origin !== url.origin) || (!readOnly && origin === null)) {
    return apiError(403, "Open Productivity from its web address.");
  }

  headers.delete("Host");
  headers.set("Accept", "application/json");
  if (origin !== null) headers.set("Origin", RENDER_WEB_ORIGIN);

  const upstream = new URL(RENDER);
  upstream.pathname = url.pathname;
  upstream.search = url.search;

  try {
    const options = { headers, cache: "no-store", redirect: "manual" };
    if (url.pathname === "/api/health") options.signal = AbortSignal.timeout(8000);
    const response = await fetch(new Request(upstream, request), options);
    if (response.headers.get("Content-Type")?.startsWith("application/json")) {
      return response;
    }
    await response.body?.cancel();
  } catch {
    // Render may still be starting, or the connection may have timed out.
  }

  return apiError(503, "Productivity is still connecting. Try again shortly.");
}

const STARTUP = `
<section id="web-startup" aria-labelledby="web-start-title">
  <div class="web-start-card">
    <img class="web-start-icon" src="/icon-192.png" width="56" height="56" alt="">
    <h1 id="web-start-title">Productivity</h1>
    <div role="status" aria-atomic="true">
      <p id="web-start-status">Opening your workspace…</p>
      <p id="web-start-detail">Checking the connection.</p>
    </div>
    <div id="web-start-progress" aria-hidden="true"></div>
    <button id="web-start-retry" class="primary" type="button" hidden>Try again</button>
    <noscript><p>Enable JavaScript to open Productivity.</p></noscript>
  </div>
</section>`;

const WEB_HEAD = `
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icon-192.png">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="referrer" content="same-origin">
<script>
  (() => {
    const root = document.documentElement;
    const savedThemes = ["light", "dark", "terminal", "pink", "contrast"];
    root.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    try {
      const saved = localStorage.getItem("productivity.web-startup-theme");
      if (savedThemes.includes(saved)) root.dataset.theme = saved;
    } catch {
      // The system color scheme is available when storage is blocked.
    }
  })();
</script>
<style>
  #account-use-local, #settings-use-local { display: none !important; }
  body[data-web-starting] > :not(#web-startup) { display: none !important; }
  #web-startup {
    box-sizing: border-box;
    min-height: 100svh;
    display: grid;
    place-items: center;
    padding: 1.25rem;
    color: var(--ink);
    background: radial-gradient(ellipse at top, var(--wash), transparent 65%), var(--page);
  }
  #web-startup [hidden], #web-startup[hidden] { display: none !important; }
  .web-start-card {
    box-sizing: border-box;
    width: min(100%, 26rem);
    padding: clamp(1.4rem, 6vw, 2.2rem);
    background: var(--surface);
    border: 1px solid var(--strong-line);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
  }
  .web-start-icon { display: block; margin-bottom: 1rem; border-radius: 13px; }
  #web-start-title { margin: 0 0 .9rem; font-size: clamp(1.55rem, 6vw, 2rem); }
  #web-start-status { margin: 0 0 .25rem; font-weight: 700; }
  #web-start-detail { margin: 0; min-height: 2.8em; color: var(--muted); }
  #web-start-progress {
    height: 4px;
    margin-top: 1rem;
    border-radius: 8px;
    overflow: hidden;
    background: var(--wash);
  }
  #web-start-progress::before {
    content: "";
    display: block;
    width: 34%;
    height: 100%;
    border-radius: inherit;
    background: var(--accent);
  }
  #web-start-retry { margin-top: 1rem; }
  :root[data-theme="contrast"] #web-startup { background: var(--page); }
  @media (prefers-reduced-motion: no-preference) {
    .web-start-card { animation: web-start-in .24s ease-out both; }
    #web-start-progress::before { animation: web-start-sweep 1.65s ease-in-out infinite alternate; }
  }
  @keyframes web-start-in { from { opacity: 0; transform: translateY(6px); } }
  @keyframes web-start-sweep { to { transform: translateX(194%); } }
</style>
<script type="module">
  const panel = document.getElementById("web-startup");
  const status = document.getElementById("web-start-status");
  const detail = document.getElementById("web-start-detail");
  const progress = document.getElementById("web-start-progress");
  const retry = document.getElementById("web-start-retry");
  retry.addEventListener("click", () => location.reload());

  function setStatus(title, description) {
    if (status.textContent !== title) status.textContent = title;
    if (detail.textContent !== description) detail.textContent = description;
  }

  function showRetry() {
    setStatus("Couldn’t connect", "Check your connection or try again in a moment.");
    progress.hidden = true;
    retry.hidden = false;
  }

  function openWorkspace() {
    setStatus("Opening your workspace…", "Connection ready.");
    const app = document.createElement("script");
    app.src = "/app.js";
    app.onload = () => {
      const root = document.documentElement;
      const rememberTheme = new MutationObserver(() => {
        try {
          localStorage.setItem("productivity.web-startup-theme", root.dataset.theme);
        } catch {
          // The workspace can still open with storage disabled.
        }
      });
      rememberTheme.observe(root, { attributeFilter: ["data-theme"] });
      panel.hidden = true;
      document.body.removeAttribute("data-web-starting");
    };
    app.onerror = showRetry;
    document.head.append(app);
  }

  const start = performance.now();
  while (performance.now() - start < 120000) {
    if (navigator.onLine) {
      try {
        const health = await fetch("/api/health", { signal: AbortSignal.timeout(12000) });
        if (health.ok && (await health.json()).service === "productivity-accounts-v1") {
          openWorkspace();
          break;
        }
      } catch {
        // The next check can recover from a temporary connection error.
      }

      if (performance.now() - start >= 45000) {
        setStatus("Still connecting…", "You can leave this screen open. Productivity will open automatically.");
      } else {
        setStatus("Connecting to your workspace…", "The server may be waking up. This usually takes about a minute.");
      }
    } else {
      setStatus("Waiting for a connection…", "Productivity will retry when you’re back online.");
    }

    await new Promise(resolve => setTimeout(resolve, 3000));
  }

  if (!document.querySelector('script[src="/app.js"]')) showRetry();
</script>`;
