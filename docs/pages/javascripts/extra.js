(() => {
  const root = document.documentElement;
  const siteRoot = new URL("../", document.currentScript.src);
  const repository = "https://github.com/x13-4zur3/productivity";
  const appearance = window.productivityDocsAppearance;
  const modeLabel = mode => mode[0].toUpperCase() + mode.slice(1);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const featureSelector = ".docs-card, .admonition, details, .docs-release, .release-highlight, table";
  let content;
  let observer;
  let indexPromise;
  let indexedEntries = [];
  let activeOption = 0;
  let progressFrame = 0;
  let toastTimer;

  const create = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };

  function setAppearance(mode) {
    appearance.set(mode);
    for (const select of document.querySelectorAll(".docs-appearance select")) select.value = mode;
  }

  const dialog = create("dialog", "docs-command-dialog");
  const input = create("input");
  const results = create("div", "docs-command-results");
  const toast = create("div", "docs-toast");
  const progress = create("div", "docs-scroll-progress");
  dialog.setAttribute("aria-label", "Command palette");
  input.type = "search";
  input.placeholder = "Search docs or run a command";
  input.autocomplete = "off";
  input.setAttribute("aria-label", "Search docs or run a command");
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", "docs-command-results");
  input.setAttribute("aria-expanded", "false");
  results.id = "docs-command-results";
  results.setAttribute("role", "listbox");
  results.setAttribute("aria-label", "Commands and search results");
  toast.setAttribute("role", "status");
  toast.hidden = true;
  progress.setAttribute("aria-hidden", "true");

  const dialogHead = create("div", "docs-command-head");
  const closeButton = create("button", "", "Esc");
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Close command palette");
  closeButton.addEventListener("click", () => dialog.close());
  dialogHead.append(input, closeButton);
  const dialogFoot = create("p", "docs-command-foot", "↑ ↓ Navigate · Enter Select · Esc Close");
  dialog.append(dialogHead, results, dialogFoot);

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.hidden = false;
    toast.textContent = message;
    toastTimer = setTimeout(() => {
      toast.hidden = true;
      toast.textContent = "";
    }, 2600);
  }

  function headings() {
    return [...(content?.querySelectorAll("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]") || [])];
  }

  function pagePermalink() {
    const url = new URL(location.href);
    url.search = "";
    return url;
  }

  async function copySection() {
    const target = pagePermalink();
    const visible = headings().filter(heading => heading.getClientRects().length);
    const header = document.querySelector(".md-header, .navbar, .wy-nav-top");
    const limit = Math.max(0, header?.getBoundingClientRect().bottom || 0) + 54;
    const heading = visible.findLast(item => item.getBoundingClientRect().top <= limit) || visible[0];
    if (heading) target.hash = heading.id;

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(target.href);
      } else {
        const field = create("textarea");
        field.value = target.href;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Clipboard unavailable");
      }
      showToast("Section link copied");
    } catch {
      showToast("Couldn’t copy the section link");
    }
  }

  function commands() {
    const appearanceCommands = (appearance?.modes || []).map(mode => ({
      title: modeLabel(mode) + " appearance",
      subtitle: root.dataset.appearance === mode ? "Selected" : "Change color mode",
      kind: "Appearance",
      action: () => setAppearance(mode),
    }));
    return [
      { title: "Copy current section link", subtitle: "Copy the section anchor to your clipboard", kind: "Action", action: copySection },
      { title: "Open GitHub repository", subtitle: "x13-4zur3/productivity", kind: "Link", url: repository, external: true },
      { title: "Open Releases", subtitle: "Downloads and release notes", kind: "Link", url: repository + "/releases", external: true },
      ...appearanceCommands,
    ];
  }

  function loadIndex() {
    indexPromise ??= fetch(new URL("search/search_index.json", siteRoot), {
      mode: "same-origin",
      redirect: "error",
    })
      .then(response => {
        if (!response.ok) throw new Error("Search index unavailable");
        return response.json();
      })
      .then(index => {
        const pageNames = new Map();
        for (const entry of index.docs) {
          if (!entry.location.includes("#")) pageNames.set(entry.location, entry.title);
        }
        indexedEntries = index.docs.flatMap(entry => {
          const url = new URL(entry.location, siteRoot);
          if (url.origin !== siteRoot.origin || !url.pathname.startsWith(siteRoot.pathname)) return [];
          return [{
            title: entry.title,
            subtitle: url.hash ? pageNames.get(entry.location.split("#")[0]) || "Documentation" : "Documentation",
            text: entry.text || "",
            kind: url.hash ? "Section" : "Page",
            url: url.href,
          }];
        });
      })
      .catch(() => { indexPromise = null; });
    return indexPromise;
  }

  function documentationEntries() {
    const entries = new Map(indexedEntries.map(entry => [entry.url, entry]));
    const current = content?.querySelector("h1")?.textContent.trim() || "Current page";
    for (const heading of headings()) {
      const url = pagePermalink();
      url.hash = heading.id;
      const existing = entries.get(url.href);
      entries.set(url.href, {
        ...existing,
        title: heading.textContent.replace(/¶/g, "").trim(),
        subtitle: current.replace(/¶/g, "").trim(),
        kind: "Section",
        url: url.href,
      });
    }
    return [...entries.values()];
  }

  const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

  function wordScore(word, title, subtitle, text) {
    const position = title.indexOf(word);
    if (position === 0 || (position > 0 && title[position - 1] === " ")) return 30;
    if (position > 0) return 19;

    let end = 0;
    let start = -1;
    let matched = 0;
    for (const character of word) {
      const next = title.indexOf(character, end);
      if (next < 0) break;
      if (start < 0) start = next;
      end = next + 1;
      matched++;
    }
    const span = end - start;
    if (word.length > 1 && matched === word.length && span <= word.length * 3) {
      return Math.max(5, 16 - span + word.length);
    }
    if (subtitle.includes(word)) return 8;
    if (text.includes(word)) return 2;
    return 0;
  }

  function rank(entry, query, words) {
    const title = normalize(entry.title);
    const subtitle = normalize(entry.subtitle);
    const text = normalize(entry.text || "");
    const scores = words.map(word => wordScore(word, title, subtitle, text));
    if (scores.includes(0)) return 0;
    return scores.reduce((total, score) => total + score, 0) +
      (title === query ? 90 : title.includes(query) ? 45 : 0);
  }

  function select(index, scroll = false) {
    const options = [...results.querySelectorAll('[role="option"]')];
    if (!options.length) {
      input.removeAttribute("aria-activedescendant");
      return;
    }
    activeOption = (index + options.length) % options.length;
    options.forEach((option, position) => option.setAttribute("aria-selected", String(position === activeOption)));
    input.setAttribute("aria-activedescendant", options[activeOption].id);
    if (scroll) options[activeOption].scrollIntoView({ block: "nearest" });
  }

  function render() {
    const query = normalize(input.value);
    const quick = commands();
    const entries = query
      ? [...quick, ...documentationEntries()].map(entry => ({ entry, score: rank(entry, query, query.split(" ")) }))
        .filter(result => result.score > 0).sort((a, b) => b.score - a.score).map(result => result.entry)
      : quick;
    results.replaceChildren();
    if (!entries.length) results.append(create("p", "docs-command-empty", "No matching pages or commands."));
    entries.slice(0, 12).forEach((entry, index) => {
      const option = create(entry.url ? "a" : "button", "docs-command-option");
      option.id = "docs-command-option-" + index;
      option.tabIndex = -1;
      option.setAttribute("role", "option");
      if (entry.url) {
        option.href = entry.url;
        if (entry.external) {
          option.target = "_blank";
          option.rel = "noopener noreferrer";
        }
      } else {
        option.type = "button";
      }
      option.append(create("span", "", entry.title), create("small", "", entry.subtitle), create("span", "docs-command-type", entry.kind));
      option.addEventListener("pointerenter", () => select(index));
      option.addEventListener("click", () => {
        dialog.close();
        entry.action?.();
      });
      results.append(option);
    });
    results.scrollTop = 0;
    select(0);
  }

  function openPalette() {
    if (!dialog.open) {
      input.value = "";
      dialog.showModal();
      input.setAttribute("aria-expanded", "true");
      render();
      void loadIndex().then(() => { if (dialog.open && input.value) render(); });
    }
    input.focus();
  }

  input.addEventListener("input", render);
  input.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      select(activeOption + (event.key === "ArrowDown" ? 1 : -1), true);
    } else if (event.key === "Enter") {
      event.preventDefault();
      results.querySelector('[aria-selected="true"]')?.click();
    }
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    input.setAttribute("aria-expanded", "false");
    if (dialog.contains(document.activeElement)) document.querySelector(".docs-command-trigger")?.focus();
  });
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });

  function injectControls(header) {
    if (!header || header.querySelector(".docs-header-controls")) return;
    const controls = create("div", "docs-header-controls");
    const trigger = create("button", "docs-command-trigger");
    trigger.type = "button";
    trigger.setAttribute("aria-label", "Open command palette");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-keyshortcuts", "Control+K Meta+K");
    const icon = create("span", "docs-command-icon");
    icon.setAttribute("aria-hidden", "true");
    trigger.append(icon, create("span", "docs-trigger-label", "Search docs"),
      create("kbd", "", /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"));
    trigger.addEventListener("click", openPalette);
    controls.append(trigger);
    if (appearance) {
      const wrapper = create("div", "docs-appearance");
      const select = create("select");
      select.setAttribute("aria-label", "Appearance");
      for (const mode of appearance.modes) {
        const option = create("option", "", modeLabel(mode));
        option.value = mode;
        select.append(option);
      }
      select.value = root.dataset.appearance;
      select.addEventListener("change", () => setAppearance(select.value));
      wrapper.append(select);
      controls.append(wrapper);
    }
    const search = header.querySelector(":scope > .md-search, :scope > .md-header__button[for='__search']");
    header.insertBefore(controls, search);
    header.classList.add("docs-custom-search");
  }

  function updateProgress() {
    progressFrame = 0;
    const range = root.scrollHeight - window.innerHeight;
    const part = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    progress.style.transform = "scaleX(" + part + ")";
  }

  function scheduleProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
  }

  function revealFrame(element, animation) {
    if (!element.parentElement.classList.contains("docs-reveal-frame")) {
      const frame = create("div", "docs-reveal-frame");
      element.before(frame);
      frame.append(element);
    }
    element.classList.add("docs-reveal-motion", animation);
    const frame = element.parentElement;
    const bounds = frame.getBoundingClientRect();
    element.classList.toggle("is-visible", bounds.bottom > 0 && bounds.top < innerHeight);
    observer.observe(frame);
  }

  function installReveals() {
    observer?.disconnect();
    if (!content || reducedMotion.matches || !("IntersectionObserver" in window)) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.firstElementChild?.classList.toggle("is-visible", entry.isIntersecting);
      }
    }, { threshold: 0 });

    let hinge = 0;
    for (const element of content.querySelectorAll(featureSelector)) {
      if (element.parentElement.closest(featureSelector)) continue;
      let target = element;
      if (element.matches("table")) {
        target = element.closest(".md-typeset__scrollwrap, .wy-table-responsive, .docs-table-scroll");
        if (!target) {
          target = create("div", "docs-table-scroll");
          element.before(target);
          target.append(element);
        }
      }
      revealFrame(target, hinge++ % 2 ? "hinge-right" : "hinge-left");
    }

    for (const element of content.querySelectorAll("p, .highlight, pre")) {
      if (element.closest(".docs-hero") ||
          element.parentElement.closest(featureSelector + ", .highlight, .docs-reveal-motion")) continue;
      revealFrame(element, "reveal-slide");
    }
  }

  function revealAnchorTab() {
    if (!location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const anchor = document.getElementById(id);
    const block = anchor?.closest(".tabbed-block");
    if (!block) return;
    const tabs = block.closest(".tabbed-set");
    const position = [...block.parentElement.children].indexOf(block);
    const radio = tabs?.querySelectorAll(':scope > input[type="radio"]')[position];
    if (radio && !radio.checked) {
      radio.checked = true;
      requestAnimationFrame(() => anchor.scrollIntoView());
    }
  }

  function mountPage() {
    content = document.querySelector(".md-content__inner") ||
      document.querySelector(".rst-content, [role='main'], main");
    const header = document.querySelector(".md-header__inner") ||
      document.querySelector(".navbar > .container, .wy-nav-top, header, [role='banner']");
    injectControls(header);
    if (header?.matches(".wy-nav-top")) injectControls(document.querySelector(".wy-side-nav-search"));
    revealAnchorTab();
    installReveals();
    scheduleProgress();
  }

  function start() {
    document.body.append(progress, dialog, toast);
    document.addEventListener("keydown", event => {
      if (dialog.open && event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        dialog.close();
        return;
      }
      const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !event.altKey;
      const editable = event.target.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])");
      const slash = event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey &&
        !dialog.open && (!editable || dialog.contains(editable));
      if (shortcut || slash) {
        event.preventDefault();
        event.stopImmediatePropagation();
        openPalette();
      }
    }, true);
    addEventListener("scroll", scheduleProgress, { passive: true });
    addEventListener("resize", scheduleProgress);
    addEventListener("hashchange", revealAnchorTab);
    reducedMotion.addEventListener("change", installReveals);

    if (typeof document$ !== "undefined" && typeof document$.subscribe === "function") {
      document$.subscribe(mountPage);
    } else {
      mountPage();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
