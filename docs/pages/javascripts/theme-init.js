(() => {
  const themes = ["obsidian", "hacker-terminal", "cyber-midnight", "nordic-frost", "studio-daylight"];
  const root = document.documentElement;
  let theme = "obsidian";
  let scanlines = false;

  try {
    const saved = localStorage.getItem("productivity-docs.theme");
    if (themes.includes(saved)) theme = saved;
    scanlines = localStorage.getItem("productivity-docs.scanlines") === "true";
  } catch {
    // Keep the default appearance when browser storage is unavailable.
  }

  root.dataset.customTheme = theme;
  root.dataset.crt = String(scanlines);
})();
