(() => {
  const modes = ["dark", "light", "system"];
  const storageKey = "productivity-docs.appearance";
  const root = document.documentElement;
  const prefersDark = matchMedia("(prefers-color-scheme: dark)");
  let mode = "dark";

  try {
    const saved = localStorage.getItem(storageKey);
    if (modes.includes(saved)) mode = saved;
  } catch {
    // Keep the default appearance when browser storage is unavailable.
  }

  function apply() {
    root.dataset.appearance = mode;
    root.dataset.colorMode = mode === "system" ? (prefersDark.matches ? "dark" : "light") : mode;
  }

  window.productivityDocsAppearance = {
    modes,
    set(nextMode) {
      if (!modes.includes(nextMode)) return;
      mode = nextMode;
      apply();
      try {
        localStorage.setItem(storageKey, mode);
      } catch {
        // Changes still apply while this tab is open.
      }
    },
  };

  apply();
  prefersDark.addEventListener("change", apply);
})();
