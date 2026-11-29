(() => {
  const key = "productivity-docs.quickstart.v1";

  function mount() {
    const checklist = document.querySelector(".docs-quickstart");
    const controls = checklist?.querySelector(".docs-steps-overview");
    if (!controls?.inert) return;
    const steps = [...checklist.querySelectorAll(".docs-step")];
    const reset = controls.querySelector("[data-step-reset]");
    const status = controls.querySelector("[data-step-status]");
    const completed = new Set();

    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) steps.forEach(step => { if (saved.includes(step.id)) completed.add(step.id); });
    } catch {
      // The checklist can still run for this visit.
    }

    function update() {
      status.textContent = completed.size + " of " + steps.length + " steps complete";
      reset.disabled = !completed.size;
      for (const step of steps) {
        const checked = completed.has(step.id);
        const button = step.querySelector("[data-step-done]");
        step.dataset.completed = String(checked);
        button.setAttribute("aria-pressed", String(checked));
        button.textContent = checked ? "Completed" : "Mark complete";
      }
      try {
        localStorage.setItem(key, JSON.stringify([...completed]));
      } catch {
        // Progress remains available until navigation.
      }
    }

    steps.forEach((step, index) => {
      const button = step.querySelector("[data-step-done]");
      button.disabled = false;
      button.addEventListener("click", () => {
        if (completed.has(step.id)) {
          completed.delete(step.id);
        } else {
          completed.add(step.id);
          const next = steps.slice(index + 1).find(item => !completed.has(item.id));
          if (next) {
            next.open = true;
            next.querySelector("summary").focus();
          }
        }
        update();
      });
    });

    reset.addEventListener("click", () => {
      completed.clear();
      steps.forEach((step, index) => { step.open = !index; });
      steps[0].querySelector("summary").focus();
      update();
    });

    const requested = steps.find(step => "#" + step.id === location.hash);
    const start = requested || steps.find(step => !completed.has(step.id)) || steps[0];
    steps.forEach(step => { step.open = step === start; });
    controls.inert = false;
    update();
  }

  if (typeof document$ !== "undefined" && typeof document$.subscribe === "function") document$.subscribe(mount);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();
