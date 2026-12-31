const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = navLinks
  .map((link) => link.getAttribute("href"))
  .filter((href) => href?.startsWith("#"))
  .map((href) => document.querySelector(href))
  .filter(Boolean);
const mobileMedia = window.matchMedia("(max-width: 760px)");
const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
const motionButton = document.querySelector(".motion-toggle");
const revealItems = [...document.querySelectorAll(".reveal")];

let userPaused = false;
try {
  userPaused = sessionStorage.getItem("portfolio-motion-paused") === "true";
} catch {
  // File previews and restricted browsers may not expose session storage.
}
let scrollScheduled = false;

const isMotionDisabled = () =>
  userPaused || motionMedia.matches || document.hidden;

// Dynamic copyright year
const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

// Mobile navigation
const closeMenu = ({ restoreFocus = false } = {}) => {
  const wasOpen = menuToggle?.getAttribute("aria-expanded") === "true";
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation");
  siteNav?.classList.remove("is-open");
  if (siteNav) siteNav.inert = mobileMedia.matches;
  if (restoreFocus && wasOpen) menuToggle?.focus();
};

menuToggle?.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
  siteNav?.classList.toggle("is-open", open);
  if (siteNav) siteNav.inert = !open;
});
navLinks.forEach((link) => link.addEventListener("click", () => closeMenu()));
mobileMedia.addEventListener("change", () => closeMenu());
closeMenu();

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu({ restoreFocus: true });
});
document.addEventListener("click", (event) => {
  if (
    menuToggle?.getAttribute("aria-expanded") === "true" &&
    !header?.contains(event.target)
  ) {
    closeMenu();
  }
});

// Reading progress & active section highlighting
const syncScroll = () => {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const progress =
    range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
  document.documentElement.style.setProperty(
    "--scroll-progress",
    String(progress),
  );
  header?.classList.toggle("is-scrolled", window.scrollY > 12);

  const marker = (header?.offsetHeight || 76) + 95;
  let current;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= marker) current = section;
  });
  navLinks.forEach((link) => {
    const active = Boolean(
      current && link.getAttribute("href") === `#${current.id}`,
    );
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  scrollScheduled = false;
};

const scheduleScroll = () => {
  if (scrollScheduled) return;
  scrollScheduled = true;
  window.requestAnimationFrame(syncScroll);
};

window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
window.addEventListener("load", scheduleScroll);
syncScroll();

// Stagger children in hero entrance
document.querySelectorAll(".hero-stagger").forEach((group) => {
  [...group.children].forEach((child, idx) => {
    child.style.setProperty("--stagger", `${idx * 65}ms`);
  });
});

// Tabular number count-up on first reveal
const animateCounter = (el) => {
  if (el.dataset.counted === "true") return;
  el.dataset.counted = "true";
  const target = Number(el.dataset.countTo);
  const startVal = Number(el.dataset.countFrom || 0);
  const format = el.dataset.countFormat || "plain";
  const formatNum = (n) =>
    format === "comma" ? Math.round(n).toLocaleString("en-US") : String(Math.round(n));

  if (isMotionDisabled() || Number.isNaN(target)) {
    el.textContent = formatNum(target);
    return;
  }

  const duration = 760;
  const startTime = performance.now();
  const tick = (now) => {
    if (isMotionDisabled()) {
      el.textContent = formatNum(target);
      return;
    }
    const elapsed = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - elapsed, 3);
    const current = startVal + (target - startVal) * eased;
    el.textContent = formatNum(current);
    if (elapsed < 1) window.requestAnimationFrame(tick);
    else el.textContent = formatNum(target);
  };
  window.requestAnimationFrame(tick);
};

// Content is visible by default. Reveal effects are enabled only with observer support.
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        entry.target
          .querySelectorAll("[data-count-to]")
          .forEach(animateCounter);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -16px 0px" },
  );

  revealItems.forEach((item, index) => {
    item.style.setProperty("--delay", `${(index % 3) * 60}ms`);
    revealObserver.observe(item);
  });

  if (!motionMedia.matches && !userPaused) {
    document.documentElement.classList.add("motion-ready");
  }
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Pipeline stage reveal & motion scene tracking
document.querySelectorAll(".pipeline").forEach((pipeline) => {
  pipeline.setAttribute("data-motion-scene", "");
  [...pipeline.children].forEach((step, index) =>
    step.style.setProperty("--stage", String(index)),
  );
});

const scenes = [...document.querySelectorAll("[data-motion-scene]")];
if ("IntersectionObserver" in window) {
  const sceneObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) =>
        entry.target.classList.toggle("is-in-view", entry.isIntersecting),
      );
    },
    { threshold: 0.1 },
  );
  scenes.forEach((scene) => sceneObserver.observe(scene));
} else {
  scenes.forEach((scene) => scene.classList.add("is-in-view"));
}

// Copy email buttons
document.querySelectorAll("[data-copy-email]").forEach((btn) => {
  const email = btn.dataset.copyEmail;
  const labelEl = btn.querySelector("[data-copy-label]");
  const defaultLabel = labelEl?.textContent || btn.textContent;
  let resetTimer;

  btn.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      textarea.remove();
    }

    if (!copied) return;
    btn.classList.add("is-copied");
    if (labelEl) labelEl.textContent = "Copied ✓";
    else btn.textContent = "Copied ✓";
    clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      btn.classList.remove("is-copied");
      if (labelEl) labelEl.textContent = defaultLabel;
      else btn.textContent = defaultLabel;
    }, 2200);
  });
});

// Querix Search interactive query-routing simulator
const routingModes = {
  semantic: {
    query: '"breathable shoes for daily walking"',
    badge: "Hybrid RRF + Rerank",
    caption: "Ambiguous intent → pgvector HNSW + BM25 → RRF → reranker",
  },
  deterministic: {
    query: '"Nike · Running · Size 10 · < $90"',
    badge: "0 LLM calls · SQL fast path",
    caption: "Exact category & filters → indexed DB lookup (no model call)",
  },
};

document.querySelectorAll("[data-search-sim]").forEach((sim) => {
  const buttons = [...sim.querySelectorAll("[data-route-choice]")];
  const queryEl = sim.querySelector("[data-sim-query]");
  const badgeEl = sim.querySelector("[data-sim-badge]");
  const captionEl = sim.querySelector("[data-sim-caption]");
  let userInteracted = false;
  let hovered = false;

  const setMode = (mode) => {
    const config = routingModes[mode];
    if (!config) return;
    sim.setAttribute("data-route-mode", mode);
    buttons.forEach((btn) =>
      btn.setAttribute("aria-pressed", String(btn.dataset.routeChoice === mode)),
    );
    if (queryEl) queryEl.textContent = config.query;
    if (badgeEl) badgeEl.textContent = config.badge;
    if (captionEl) captionEl.textContent = config.caption;
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      userInteracted = true;
      setMode(btn.dataset.routeChoice);
    });
  });

  sim.addEventListener("mouseenter", () => {
    hovered = true;
  });
  sim.addEventListener("mouseleave", () => {
    hovered = false;
  });
  sim.addEventListener("focusin", () => {
    hovered = true;
  });
  sim.addEventListener("focusout", () => {
    hovered = false;
  });

  if (sim.dataset.autoCycle === "true") {
    window.setInterval(() => {
      if (
        userInteracted ||
        hovered ||
        isMotionDisabled() ||
        !sim.classList.contains("is-in-view")
      ) {
        return;
      }
      const next =
        sim.getAttribute("data-route-mode") === "semantic"
          ? "deterministic"
          : "semantic";
      setMode(next);
    }, 5200);
  }
});

// Conversational Commerce interactive state-diff simulator (homepage + case study)
const commerceSteps = [
  {
    turn: "Turn 01",
    request: "Lightweight shoes for walking.",
    chips: [
      { label: "Category: Footwear", kind: "added" },
      { label: "Use: Walking", kind: "added" },
      { label: "Trait: Lightweight", kind: "added" },
    ],
    explanation:
      "Creates persistent shopping task, runs Qdrant dense + BM25 retrieval, and grounds highlights in supplied catalog records.",
  },
  {
    turn: "Turn 02",
    request: "Under $60 instead.",
    chips: [
      { label: "Category: Footwear", kind: "kept" },
      { label: "Use: Walking", kind: "kept" },
      { label: "Trait: Lightweight", kind: "kept" },
      { label: "+ Price: ≤ $60", kind: "added" },
    ],
    explanation:
      "Retains prior requirements, applies mandatory PostgreSQL price filter against historical observations, and re-ranks candidates.",
  },
  {
    turn: "Turn 03",
    request: "Compare the first two.",
    chips: [
      { label: "Active task kept", kind: "kept" },
      { label: "↳ Ref: Results #1 & #2", kind: "action" },
      { label: "Unknowns flagged", kind: "action" },
    ],
    explanation:
      "Resolves coreference to prior results and contrasts supplied listing fields while marking missing specs explicitly.",
  },
];

document.querySelectorAll("[data-commerce-demo]").forEach((demo) => {
  const buttons = [...demo.querySelectorAll("[data-commerce-step]")];
  const turnEl = demo.querySelector("[data-demo-turn]");
  const reqEl = demo.querySelector("[data-demo-request]");
  const stateEl = demo.querySelector("[data-demo-state]");
  const expEl = demo.querySelector("[data-demo-explanation]");
  let currentIndex = 0;
  let userInteracted = false;
  let hovered = false;

  const renderStep = (idx, animate = true) => {
    const step = commerceSteps[idx];
    if (!step) return;
    currentIndex = idx;
    buttons.forEach((btn) =>
      btn.setAttribute("aria-pressed", String(Number(btn.dataset.commerceStep) === idx)),
    );

    const applyUpdate = () => {
      if (turnEl) turnEl.textContent = step.turn;
      if (reqEl) {
        reqEl.textContent = step.request;
        reqEl.classList.remove("is-updating");
      }
      if (expEl) expEl.textContent = step.explanation;
      if (stateEl) {
        stateEl.replaceChildren(
          ...step.chips.map((chip, i) => {
            const el = document.createElement("span");
            el.className = "state-chip";
            if (chip.kind === "added") el.classList.add("is-added");
            if (chip.kind === "action") el.classList.add("is-action");
            el.style.animationDelay = `${i * 45}ms`;
            el.textContent = chip.label;
            return el;
          }),
        );
      }
    };

    if (animate && reqEl && !isMotionDisabled()) {
      reqEl.classList.add("is-updating");
      window.setTimeout(applyUpdate, 120);
    } else {
      applyUpdate();
    }
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      userInteracted = true;
      renderStep(Number(button.dataset.commerceStep), true);
    });
  });

  demo.addEventListener("mouseenter", () => {
    hovered = true;
  });
  demo.addEventListener("mouseleave", () => {
    hovered = false;
  });
  demo.addEventListener("focusin", () => {
    hovered = true;
  });
  demo.addEventListener("focusout", () => {
    hovered = false;
  });

  if (demo.dataset.autoCycle === "true") {
    window.setInterval(() => {
      if (
        userInteracted ||
        hovered ||
        isMotionDisabled() ||
        !demo.classList.contains("is-in-view")
      ) {
        return;
      }
      renderStep((currentIndex + 1) % commerceSteps.length, true);
    }, 4800);
  }
});

// Motion preference & pause toggle
const syncMotion = () => {
  const reduced = motionMedia.matches;
  const paused = userPaused || reduced || document.hidden;
  document.documentElement.toggleAttribute("data-motion-paused", paused);
  if (reduced || userPaused) {
    document.documentElement.classList.remove("motion-ready");
    revealItems.forEach((item) => item.classList.add("is-visible"));
    document.querySelectorAll("[data-count-to]").forEach(animateCounter);
  }
  if (!motionButton) return;
  motionButton.disabled = reduced;
  motionButton.setAttribute("aria-pressed", String(userPaused));
  motionButton.querySelector("[data-motion-label]").textContent = reduced
    ? "Reduced motion enabled"
    : userPaused
      ? "Resume animations"
      : "Pause animations";
  motionButton.querySelector(".motion-symbol").textContent = userPaused
    ? "▶"
    : "Ⅱ";
};

motionButton?.addEventListener("click", () => {
  userPaused = !userPaused;
  try {
    sessionStorage.setItem("portfolio-motion-paused", String(userPaused));
  } catch {
    // Control continues to work when storage is unavailable.
  }
  syncMotion();
});
motionMedia.addEventListener("change", syncMotion);
document.addEventListener("visibilitychange", syncMotion);
syncMotion();
