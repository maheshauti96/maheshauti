const KEY = "ma-theme";

const LIMBO_DEMO = {
  "claude-checkout": {
    app: "Claude",
    icon: "/img/logos/claude.png",
    title: "Fix the flaky checkout test",
    question: "Commit and push this change?",
    actions: ["Commit and push", "Not yet"],
    time: "now",
    note: "Claude is waiting on your answer. Click a card button and Limbo answers in Claude, then returns your screen.",
  },
  "cursor-scripts": {
    app: "Cursor",
    icon: "/img/logos/cursor.png",
    title: "Tidy the build scripts",
    detail: "Read Makefile, build.sh",
    source: "Cursor · Read-only local state DB",
    time: "5m",
    note: "Cursor is running (Read Makefile, build.sh), read-only from Cursor's local state database.",
  },
  "chatgpt-payments": {
    app: "ChatGPT",
    icon: "/img/logos/codex.svg",
    title: "Refactor the payments client",
    detail: "Running a command",
    source: "ChatGPT · Live Codex rollout",
    time: "3m",
    note: "ChatGPT Codex thread is running a command, tracked from its open local rollout file.",
  },
  "antigravity-pipeline": {
    app: "Antigravity",
    icon: "/img/logos/antigravity.png",
    title: "Profile the image pipeline",
    detail: "Running",
    source: "Antigravity · Conversation summaries",
    time: "1m 30s",
    note: "Antigravity conversation is active, watched read-only from local conversation summaries.",
  },
  "orca-release": {
    app: "Orca",
    icon: "/img/logos/orca.png",
    title: "Ship release notes",
    detail: "Finished · Worktree in Orca",
    source: "Orca · Open agent thread",
    time: "18m",
    note: "Orca thread finished 18m ago. One click switches straight to Orca.",
  },
};

const LIMBO_ORDER = [
  "claude-checkout",
  "cursor-scripts",
  "chatgpt-payments",
  "antigravity-pipeline",
  "orca-release",
];

function motion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant"
    : "smooth";
}

function apply(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  });
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    theme === "dark" ? "#101514" : "#f5f5f0",
  );
  document.querySelectorAll("vortex-spiral").forEach((el) => {
    el.setAttribute("appearance", theme);
    el.setAttribute("glass", "");
    if (typeof el.setAppearance === "function") el.setAppearance(theme);
  });
}

function current() {
  return document.documentElement.getAttribute("data-theme") || "dark";
}

function bindTheme() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme-toggle]");
    if (!button) return;
    const next = current() === "dark" ? "light" : "dark";
    apply(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // The selected theme still works when browser storage is unavailable.
    }
  });
}

function istClock(date = new Date()) {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${time} IST`;
}

function bindClock() {
  const el = document.querySelector("[data-ist-clock]");
  if (!el) return;
  const tick = () => {
    el.textContent = istClock();
  };
  tick();
  setInterval(tick, 60_000);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeAvatar(iconSrc, state) {
  const wrap = el("span", "limbo-avatar");
  const img = document.createElement("img");
  img.src = iconSrc;
  img.alt = "";
  img.width = 22;
  img.height = 22;
  const badge = el(
    "span",
    `limbo-badge ${state === "waiting" ? "is-wait" : state === "running" ? "is-run" : "is-done"}`,
    state === "waiting" ? "!" : state === "finished" ? "✓" : "",
  );
  badge.setAttribute("aria-hidden", "true");
  wrap.append(img, badge);
  return wrap;
}

function bindSessions() {
  const root = document.querySelector("[data-limbo-demo]");
  if (!root) return;

  const screenEl = root.closest(".screen");
  const log = screenEl?.querySelector("[data-session-log]");
  const titleEl = screenEl?.querySelector("[data-screen-title]");
  const listEl = root.querySelector("[data-limbo-list]");
  const stripEl = root.querySelector("[data-limbo-strip]");
  const popoverEl = root.querySelector("[data-limbo-popover]");
  const filterBar = root.querySelector("[data-limbo-filter-bar]");
  const filterSummary = root.querySelector("[data-limbo-filter-summary]");
  const answeredRow = root.querySelector("[data-limbo-answered-row]");
  const answeredTag = root.querySelector("[data-limbo-answered-tag]");
  const resetBtn = root.querySelector("[data-limbo-reset]");
  const waitChip = root.querySelector('[data-limbo-filter="waiting"]');
  const runChip = root.querySelector('[data-limbo-filter="running"]');

  const state = {
    layout: "list",
    filter: null,
    answered: null,
    dismissed: new Set(),
    selectedStrip: "claude-checkout",
    selectedRow: null,
  };

  const sessionState = (id) => {
    if (id === "claude-checkout") return state.answered ? "finished" : "waiting";
    if (id === "orca-release") return "finished";
    return "running";
  };

  const setLog = (text) => {
    if (log && text) log.textContent = text;
  };

  const renderPopover = () => {
    if (!popoverEl) return;
    const visibleIds = LIMBO_ORDER.filter((id) => !state.dismissed.has(id));
    if (!visibleIds.includes(state.selectedStrip)) {
      state.selectedStrip = visibleIds[0] || null;
    }
    popoverEl.replaceChildren();
    if (!state.selectedStrip) {
      popoverEl.append(el("p", "limbo-pop-sub", "All demo sessions are hidden. Click Reset to bring them back."));
      return;
    }

    const id = state.selectedStrip;
    const item = LIMBO_DEMO[id];
    const kind = sessionState(id);

    const top = el("div", "limbo-card-top");
    top.append(
      makeAvatar(item.icon, kind),
      el("span", "limbo-card-title", item.title),
      el("time", "limbo-time", kind === "finished" && id === "claude-checkout" ? "now" : item.time),
    );
    popoverEl.append(top);

    if (kind === "waiting") {
      popoverEl.append(el("p", "limbo-q", item.question));
      const actions = el("div", "limbo-actions");
      item.actions.forEach((label, idx) => {
        const button = el("button", `limbo-act${idx === 0 ? " is-primary" : ""}`);
        button.type = "button";
        button.dataset.limboAnswer = label;
        button.append(document.createTextNode(`${label} `));
        const arrow = el("span", "", "↗");
        arrow.setAttribute("aria-hidden", "true");
        button.append(arrow);
        actions.append(button);
      });
      popoverEl.append(actions);
    } else {
      const copy =
        id === "claude-checkout"
          ? `Answered "${state.answered}" in Claude. Limbo restored your active window.`
          : `${item.detail} · ${item.source}`;
      popoverEl.append(el("p", "limbo-pop-sub", copy));
    }

    if (kind !== "running") {
      const foot = el("div", "limbo-pop-foot");
      if (id === "claude-checkout") {
        foot.append(el("span", "", "Snooze"));
        for (const dur of ["1h", "3h"]) {
          const btn = el("button", "limbo-mini-btn", dur);
          btn.type = "button";
          btn.dataset.limboSnooze = id;
          btn.dataset.limboDur = dur;
          foot.append(btn);
        }
      } else {
        foot.append(el("span", "", item.app));
      }
      const hideBtn = el("button", "limbo-mini-btn is-hide", "Hide");
      hideBtn.type = "button";
      hideBtn.dataset.limboHide = id;
      foot.append(hideBtn);
      popoverEl.append(foot);
    }
  };

  const sync = () => {
    const waitingVisible = !state.answered && !state.dismissed.has("claude-checkout");
    const runningCount = ["cursor-scripts", "chatgpt-payments", "antigravity-pipeline"].filter(
      (id) => !state.dismissed.has(id),
    ).length;
    const finishedCount =
      (state.answered && !state.dismissed.has("claude-checkout") ? 1 : 0) +
      (!state.dismissed.has("orca-release") ? 1 : 0);
    const totalVisible = (waitingVisible ? 1 : 0) + runningCount + finishedCount;

    if (state.filter === "waiting" && !waitingVisible) state.filter = null;

    root.dataset.layout = state.layout;
    root.dataset.glow = waitingVisible ? "waiting" : runningCount > 0 ? "running" : "done";
    if (titleEl) {
      titleEl.textContent =
        state.layout === "strip" ? "Limbo · one-line strip" : "Limbo · keep-on-top window";
    }

    if (listEl) listEl.hidden = state.layout !== "list";
    if (stripEl) stripEl.hidden = state.layout !== "strip";

    root.querySelectorAll("[data-limbo-layout]").forEach((btn) => {
      const active = btn.dataset.limboLayout === state.layout;
      btn.classList.toggle("is-on", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (runChip) {
      runChip.querySelector('[data-limbo-count="running"]').textContent = String(runningCount);
      runChip.setAttribute("aria-pressed", String(state.filter === "running"));
    }
    if (waitChip) {
      waitChip.hidden = !waitingVisible;
      waitChip.querySelector('[data-limbo-count="waiting"]').textContent = waitingVisible ? "1" : "0";
      waitChip.setAttribute("aria-pressed", String(state.filter === "waiting"));
    }
    if (resetBtn) {
      resetBtn.hidden = !state.answered && state.dismissed.size === 0;
    }

    const waitGroup = root.querySelector('[data-limbo-group="waiting"]');
    const runGroup = root.querySelector('[data-limbo-group="running"]');
    const doneGroup = root.querySelector('[data-limbo-group="finished"]');

    if (waitGroup) {
      waitGroup.hidden = !waitingVisible || (state.filter && state.filter !== "waiting");
    }
    if (runGroup) {
      runGroup.hidden = runningCount === 0 || (state.filter && state.filter !== "running");
    }
    if (doneGroup) {
      doneGroup.hidden = finishedCount === 0 || Boolean(state.filter);
      const countEl = doneGroup.querySelector('[data-limbo-group-count="finished"]');
      if (countEl) countEl.textContent = String(finishedCount);
    }

    if (answeredRow) {
      answeredRow.hidden = !state.answered || state.dismissed.has("claude-checkout");
    }
    if (answeredTag && state.answered) {
      answeredTag.textContent = state.answered;
    }

    const orcaListRow = doneGroup?.querySelector('[data-limbo-item="orca-release"]');
    if (orcaListRow) orcaListRow.hidden = state.dismissed.has("orca-release");

    if (filterBar && filterSummary) {
      filterBar.hidden = !state.filter;
      if (state.filter) {
        const shown = state.filter === "waiting" ? (waitingVisible ? 1 : 0) : runningCount;
        filterSummary.textContent = `Showing ${shown} of ${totalVisible}`;
      }
    }

    root.querySelectorAll(".limbo-row").forEach((row) => {
      const on = row.dataset.limboItem === state.selectedRow && !row.hidden;
      row.classList.toggle("is-on", on);
      row.setAttribute("aria-pressed", String(on));
    });

    root.querySelectorAll("[data-limbo-strip-chip]").forEach((chip) => {
      const id = chip.dataset.limboStripChip;
      const hidden = state.dismissed.has(id);
      const kind = sessionState(id);
      chip.hidden = hidden;
      chip.classList.toggle("is-waiting", kind === "waiting");
      chip.classList.toggle("is-running", kind === "running");
      chip.classList.toggle("is-finished", kind === "finished");
      if (id === "claude-checkout") {
        const badge = chip.querySelector(".limbo-badge");
        if (badge) {
          badge.className = `limbo-badge ${kind === "waiting" ? "is-wait" : "is-done"}`;
          badge.textContent = kind === "waiting" ? "!" : "✓";
        }
      }
    });

    renderPopover();

    root.querySelectorAll("[data-limbo-strip-chip]").forEach((chip) => {
      const on = chip.dataset.limboStripChip === state.selectedStrip && !chip.hidden;
      chip.classList.toggle("is-on", on);
      chip.setAttribute("aria-pressed", String(on));
    });
  };

  root.addEventListener("click", (event) => {
    const layoutBtn = event.target.closest("[data-limbo-layout]");
    if (layoutBtn && root.contains(layoutBtn)) {
      state.layout = layoutBtn.dataset.limboLayout;
      sync();
      setLog(
        state.layout === "strip"
          ? "Strip layout fits above or below full-screen video and takes over automatically when an app goes full screen."
          : "Keep-on-top window floats above every Space and full-screen app without stealing keyboard focus.",
      );
      return;
    }

    const filterBtn = event.target.closest("[data-limbo-filter]");
    if (filterBtn && root.contains(filterBtn)) {
      const next = filterBtn.dataset.limboFilter;
      state.filter = state.filter === next ? null : next;
      if (state.layout !== "list") state.layout = "list";
      sync();
      setLog(
        state.filter === "running"
          ? "Filtered to running sessions across Cursor, ChatGPT, and Antigravity."
          : state.filter === "waiting"
            ? "Filtered to sessions waiting on your input."
            : "Showing all active and recently finished sessions.",
      );
      return;
    }

    if (event.target.closest("[data-limbo-clear-filter]")) {
      state.filter = null;
      sync();
      setLog("Showing all active and recently finished sessions.");
      return;
    }

    const answerBtn = event.target.closest("[data-limbo-answer]");
    if (answerBtn && root.contains(answerBtn)) {
      state.answered = answerBtn.dataset.limboAnswer;
      state.selectedRow = "claude-checkout";
      sync();
      setLog(
        `Sent "${state.answered}" straight to Claude from the card, cleared the amber glow, and returned your active window.`,
      );
      return;
    }

    const snoozeBtn = event.target.closest("[data-limbo-snooze]");
    if (snoozeBtn && root.contains(snoozeBtn)) {
      const id = snoozeBtn.dataset.limboSnooze;
      const dur = snoozeBtn.dataset.limboDur;
      state.dismissed.add(id);
      sync();
      setLog(`Snoozed "${LIMBO_DEMO[id].title}" for ${dur}. It wakes automatically or as soon as the session moves on.`);
      return;
    }

    const hideBtn = event.target.closest("[data-limbo-hide]");
    if (hideBtn && root.contains(hideBtn)) {
      const id = hideBtn.dataset.limboHide;
      state.dismissed.add(id);
      sync();
      setLog(`Hidden "${LIMBO_DEMO[id].title}" until it runs again or finishes a new turn.`);
      return;
    }

    if (event.target.closest("[data-limbo-reset]")) {
      state.answered = null;
      state.dismissed.clear();
      state.filter = null;
      state.selectedRow = null;
      state.selectedStrip = "claude-checkout";
      sync();
      setLog("Demo reset. Answer the waiting card, filter by state, or switch to the one-line strip.");
      return;
    }

    const stripChip = event.target.closest("[data-limbo-strip-chip]");
    if (stripChip && root.contains(stripChip)) {
      const id = stripChip.dataset.limboStripChip;
      state.selectedStrip = id;
      sync();
      setLog(LIMBO_DEMO[id]?.note);
      return;
    }

    const row = event.target.closest(".limbo-row");
    if (row && root.contains(row)) {
      const id = row.dataset.limboItem;
      state.selectedRow = id;
      sync();
      setLog(
        id === "claude-checkout" && state.answered
          ? `Claude session answered ("${state.answered}") directly from Limbo.`
          : LIMBO_DEMO[id]?.note,
      );
    }
  });

  sync();
}

let holdSpy = false;

function setSpy(id) {
  document.querySelectorAll("nav [data-jump]").forEach((node) => {
    const active = node.getAttribute("data-jump") === id;
    node.classList.toggle("is-on", active);
    if (active) node.setAttribute("aria-current", "location");
    else node.removeAttribute("aria-current");
  });
}

function jumpTo(id) {
  const el = document.getElementById(id);
  if (!el) return;
  holdSpy = true;
  setSpy(id);
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: motion(), block: "start" });
  history.replaceState(null, "", `#${id}`);
  const release = () => {
    holdSpy = false;
    window.removeEventListener("scrollend", release);
  };
  window.addEventListener("scrollend", release);
  setTimeout(release, 900);
}

function bindJumps() {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("[data-jump]");
    if (!link) return;
    const id = link.getAttribute("data-jump");
    if (!id || !document.getElementById(id)) return;
    event.preventDefault();
    jumpTo(id);
  });
}

function bindSpy() {
  const sections = [...document.querySelectorAll("[data-section]")];
  if (!sections.length) return;
  const bar = document.querySelector(".menubar");

  const sync = () => {
    if (holdSpy) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0 && window.scrollY >= max - 48) {
      setSpy(sections.at(-1).id);
      return;
    }
    const line = (bar ? bar.offsetHeight : 0) + 32;
    let currentId = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) currentId = section.id;
    }
    setSpy(currentId);
  };

  let pendingFrame = null;
  const schedule = () => {
    if (pendingFrame !== null) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = null;
      sync();
    });
  };

  sync();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
}

bindTheme();
bindClock();
bindSessions();
bindJumps();
bindSpy();
apply(current());
