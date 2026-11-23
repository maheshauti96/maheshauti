(() => {
  const THEME_KEY = "ma-theme";

  function getTheme() {
    return document.documentElement.getAttribute("data-theme") || "dark";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
    });
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      theme === "dark" ? "#0b0e0d" : "#f4f2ec",
    );
    document.querySelectorAll("vortex-spiral").forEach((el) => {
      el.setAttribute("appearance", theme);
      el.setAttribute("glass", "");
      if (typeof el.setAppearance === "function") el.setAppearance(theme);
    });
  }

  function bindTheme() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-theme-toggle]");
      if (!button) return;
      const next = getTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Selected theme still works when browser storage is unavailable.
      }
    });
  }

  function bindClock() {
    const el = document.querySelector("[data-ist-clock]");
    if (!el) return;
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tick = () => {
      el.textContent = `${fmt.format(new Date())} IST`;
    };
    tick();
    setInterval(tick, 30_000);
  }

  function bindSpecular() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll(".spec-card").forEach((card) => {
      let frame = null;
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.setProperty("--mx", `${x}px`);
          card.style.setProperty("--my", `${y}px`);
        });
      });
    });
  }

  function bindNavigation() {
    const nav = document.querySelector(".dock-nav");
    const slider = nav?.querySelector(".dock-slider");
    const links = nav ? [...nav.querySelectorAll("a")] : [];
    const mobileLinks = [...document.querySelectorAll(".mobile-dock a")];
    const sections = [...document.querySelectorAll("section[data-section]")];
    const progress = document.querySelector(".dock-progress i");

    function moveSlider(activeLink) {
      if (!slider) return;
      if (!activeLink) {
        slider.style.opacity = "0";
        return;
      }
      slider.style.opacity = "1";
      slider.style.width = `${activeLink.offsetWidth}px`;
      slider.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    }

    // Blog / non-home pages: position slider on aria-current="page" link.
    if (!sections.length) {
      const current = nav?.querySelector('a[aria-current="page"]');
      if (current) {
        const place = () => moveSlider(current);
        requestAnimationFrame(place);
        window.addEventListener("resize", place);
      }
      return;
    }

    function setActive(id) {
      let activeDesktop = null;
      links.forEach((a) => {
        const on = a.dataset.spy === id;
        a.classList.toggle("is-on", on);
        if (on) {
          a.setAttribute("aria-current", "location");
          activeDesktop = a;
        } else {
          a.removeAttribute("aria-current");
        }
      });
      mobileLinks.forEach((a) => {
        const on = a.dataset.spy === id;
        a.classList.toggle("is-on", on);
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      moveSlider(activeDesktop);
    }

    let raf = null;
    function syncScroll() {
      const scrollY = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress && max > 0) {
        progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / max))})`;
      }
      if (max > 0 && scrollY >= max - 60) {
        setActive(sections.at(-1)?.id);
        return;
      }
      let currentId = sections[0]?.id;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= 160) currentId = sec.id;
      }
      setActive(currentId);
    }

    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        syncScroll();
      });
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    syncScroll();
  }

  function bindReveal() {
    const items = [...document.querySelectorAll(".reveal")];
    if (!items.length) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
    );
    items.forEach((el) => io.observe(el));
  }

  const LIMBO_DEMO = {
    "claude-checkout": {
      app: "Claude",
      icon: "/img/logos/claude.png",
      title: "Fix the flaky checkout test",
      question: "Commit and push this change?",
      actions: ["Commit and push", "Not yet"],
      time: "now",
      note: "Claude is waiting on your answer. Click a card button and Limbo answers in Claude, then restores your screen.",
    },
    "cursor-scripts": {
      app: "Cursor",
      icon: "/img/logos/cursor.png",
      title: "Tidy the build scripts",
      detail: "Read Makefile, build.sh",
      source: "Cursor · Local state DB",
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
      note: "ChatGPT Codex thread is running a command, tracked from its open rollout file.",
    },
    "antigravity-pipeline": {
      app: "Antigravity",
      icon: "/img/logos/antigravity.png",
      title: "Profile the image pipeline",
      detail: "Running",
      source: "Antigravity · Conversation summaries",
      time: "1m 30s",
      note: "Antigravity conversation is active, watched read-only from local summaries.",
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
  const LIMBO_ORDER = Object.keys(LIMBO_DEMO);

  function makeEl(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function makeAvatar(src, state) {
    const wrap = makeEl("span", "limbo-avatar");
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.width = 22;
    img.height = 22;
    const badge = makeEl(
      "span",
      `limbo-badge ${state === "waiting" ? "is-wait" : state === "running" ? "is-run" : "is-done"}`,
      state === "waiting" ? "!" : state === "finished" ? "✓" : "",
    );
    badge.setAttribute("aria-hidden", "true");
    wrap.append(img, badge);
    return wrap;
  }

  function bindLimbo() {
    const root = document.querySelector("[data-limbo-demo]");
    if (!root) return;
    const stage = root.closest(".inst-stage");
    const log = stage?.querySelector("[data-session-log]");
    const titleEl = stage?.querySelector("[data-screen-title]");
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

    const st = {
      layout: "list",
      filter: null,
      answered: null,
      dismissed: new Set(),
      selectedStrip: "claude-checkout",
      selectedRow: null,
    };

    const kindOf = (id) => {
      if (id === "claude-checkout") return st.answered ? "finished" : "waiting";
      if (id === "orca-release") return "finished";
      return "running";
    };

    const setLog = (t) => {
      if (log && t) log.textContent = t;
    };

    function renderPopover() {
      if (!popoverEl) return;
      const visible = LIMBO_ORDER.filter((id) => !st.dismissed.has(id));
      if (!visible.includes(st.selectedStrip)) st.selectedStrip = visible[0] || null;
      popoverEl.replaceChildren();
      if (!st.selectedStrip) {
        popoverEl.append(makeEl("p", "limbo-pop-sub", "All demo sessions hidden. Click Reset above to restore."));
        return;
      }
      const id = st.selectedStrip;
      const item = LIMBO_DEMO[id];
      const kind = kindOf(id);

      const top = makeEl("div", "limbo-card-top");
      top.append(
        makeAvatar(item.icon, kind),
        makeEl("span", "limbo-card-title", item.title),
        makeEl("time", "limbo-time", kind === "finished" && id === "claude-checkout" ? "now" : item.time),
      );
      popoverEl.append(top);

      if (kind === "waiting") {
        popoverEl.append(makeEl("p", "limbo-q", item.question));
        const acts = makeEl("div", "limbo-actions");
        item.actions.forEach((label, idx) => {
          const b = makeEl("button", `limbo-act${idx === 0 ? " is-primary" : ""}`);
          b.type = "button";
          b.dataset.limboAnswer = label;
          const arrow = makeEl("span", "", "↗");
          arrow.setAttribute("aria-hidden", "true");
          b.append(document.createTextNode(`${label} `), arrow);
          acts.append(b);
        });
        popoverEl.append(acts);
      } else {
        const copy =
          id === "claude-checkout"
            ? `Answered "${st.answered}" in Claude. Limbo restored your active window.`
            : `${item.detail} · ${item.source}`;
        popoverEl.append(makeEl("p", "limbo-pop-sub", copy));
      }

      if (kind !== "running") {
        const foot = makeEl("div", "limbo-pop-foot");
        if (id === "claude-checkout") {
          foot.append(makeEl("span", "", "Snooze"));
          for (const d of ["1h", "3h"]) {
            const b = makeEl("button", "limbo-mini-btn", d);
            b.type = "button";
            b.dataset.limboSnooze = id;
            b.dataset.limboDur = d;
            foot.append(b);
          }
        } else {
          foot.append(makeEl("span", "", item.app));
        }
        const hide = makeEl("button", "limbo-mini-btn is-hide", "Hide");
        hide.type = "button";
        hide.dataset.limboHide = id;
        foot.append(hide);
        popoverEl.append(foot);
      }
    }

    function sync() {
      const waitVis = !st.answered && !st.dismissed.has("claude-checkout");
      const runCnt = ["cursor-scripts", "chatgpt-payments", "antigravity-pipeline"].filter(
        (id) => !st.dismissed.has(id),
      ).length;
      const doneCnt =
        (st.answered && !st.dismissed.has("claude-checkout") ? 1 : 0) +
        (!st.dismissed.has("orca-release") ? 1 : 0);
      const total = (waitVis ? 1 : 0) + runCnt + doneCnt;

      if (st.filter === "waiting" && !waitVis) st.filter = null;

      root.dataset.layout = st.layout;
      root.dataset.glow = waitVis ? "waiting" : runCnt > 0 ? "running" : "done";
      if (titleEl) {
        titleEl.textContent =
          st.layout === "strip" ? "Limbo · full-screen cinema strip" : "Limbo · keep-on-top window";
      }

      if (listEl) listEl.hidden = st.layout !== "list";
      if (stripEl) stripEl.hidden = st.layout !== "strip";

      root.querySelectorAll("[data-limbo-layout]").forEach((b) => {
        const on = b.dataset.limboLayout === st.layout;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
      });

      if (runChip) {
        runChip.querySelector('[data-limbo-count="running"]').textContent = String(runCnt);
        runChip.setAttribute("aria-pressed", String(st.filter === "running"));
      }
      if (waitChip) {
        waitChip.hidden = !waitVis;
        waitChip.setAttribute("aria-pressed", String(st.filter === "waiting"));
      }
      if (resetBtn) resetBtn.hidden = !st.answered && st.dismissed.size === 0;

      const wg = root.querySelector('[data-limbo-group="waiting"]');
      const rg = root.querySelector('[data-limbo-group="running"]');
      const dg = root.querySelector('[data-limbo-group="finished"]');
      if (wg) wg.hidden = !waitVis || (st.filter && st.filter !== "waiting");
      if (rg) rg.hidden = runCnt === 0 || (st.filter && st.filter !== "running");
      if (dg) {
        dg.hidden = doneCnt === 0 || Boolean(st.filter);
        const c = dg.querySelector('[data-limbo-group-count="finished"]');
        if (c) c.textContent = String(doneCnt);
      }

      if (answeredRow) answeredRow.hidden = !st.answered || st.dismissed.has("claude-checkout");
      if (answeredTag && st.answered) answeredTag.textContent = st.answered;
      const orcaRow = dg?.querySelector('[data-limbo-item="orca-release"]');
      if (orcaRow) orcaRow.hidden = st.dismissed.has("orca-release");

      if (filterBar && filterSummary) {
        filterBar.hidden = !st.filter;
        if (st.filter) {
          const shown = st.filter === "waiting" ? (waitVis ? 1 : 0) : runCnt;
          filterSummary.textContent = `Showing ${shown} of ${total}`;
        }
      }

      root.querySelectorAll(".limbo-row").forEach((r) => {
        const on = r.dataset.limboItem === st.selectedRow && !r.hidden;
        r.classList.toggle("is-on", on);
        r.setAttribute("aria-pressed", String(on));
      });

      root.querySelectorAll("[data-limbo-strip-chip]").forEach((c) => {
        const id = c.dataset.limboStripChip;
        const k = kindOf(id);
        c.hidden = st.dismissed.has(id);
        c.classList.toggle("is-waiting", k === "waiting");
        c.classList.toggle("is-running", k === "running");
        c.classList.toggle("is-finished", k === "finished");
        if (id === "claude-checkout") {
          const b = c.querySelector(".limbo-badge");
          if (b) {
            b.className = `limbo-badge ${k === "waiting" ? "is-wait" : "is-done"}`;
            b.textContent = k === "waiting" ? "!" : "✓";
          }
        }
      });

      renderPopover();

      root.querySelectorAll("[data-limbo-strip-chip]").forEach((c) => {
        const on = c.dataset.limboStripChip === st.selectedStrip && !c.hidden;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", String(on));
      });
    }

    root.addEventListener("click", (e) => {
      const lb = e.target.closest("[data-limbo-layout]");
      if (lb) {
        st.layout = lb.dataset.limboLayout;
        sync();
        setLog(
          st.layout === "strip"
            ? "Notice how the strip tucks cleanly into the letterbox bar above a full-screen video without covering the frame."
            : "Keep-on-top window floats above every Space and full-screen app without stealing keyboard focus.",
        );
        return;
      }
      const fb = e.target.closest("[data-limbo-filter]");
      if (fb) {
        const next = fb.dataset.limboFilter;
        st.filter = st.filter === next ? null : next;
        st.layout = "list";
        sync();
        setLog(st.filter ? `Filtered to ${st.filter} sessions.` : "Showing all active and recently finished sessions.");
        return;
      }
      if (e.target.closest("[data-limbo-clear-filter]")) {
        st.filter = null;
        sync();
        setLog("Showing all active and recently finished sessions.");
        return;
      }
      const ab = e.target.closest("[data-limbo-answer]");
      if (ab) {
        st.answered = ab.dataset.limboAnswer;
        st.selectedRow = "claude-checkout";
        sync();
        setLog(`Sent "${st.answered}" straight to Claude from the card, cleared the amber glow, and returned your screen.`);
        return;
      }
      const sb = e.target.closest("[data-limbo-snooze]");
      if (sb) {
        st.dismissed.add(sb.dataset.limboSnooze);
        sync();
        setLog(`Snoozed "${LIMBO_DEMO[sb.dataset.limboSnooze].title}" for ${sb.dataset.limboDur}.`);
        return;
      }
      const hb = e.target.closest("[data-limbo-hide]");
      if (hb) {
        st.dismissed.add(hb.dataset.limboHide);
        sync();
        setLog(`Hidden "${LIMBO_DEMO[hb.dataset.limboHide].title}" until it runs again.`);
        return;
      }
      if (e.target.closest("[data-limbo-reset]")) {
        st.answered = null;
        st.dismissed.clear();
        st.filter = null;
        st.selectedRow = null;
        st.selectedStrip = "claude-checkout";
        sync();
        setLog("Demo reset. Answer the waiting card, filter by state, or switch to the cinema strip.");
        return;
      }
      const sc = e.target.closest("[data-limbo-strip-chip]");
      if (sc) {
        st.selectedStrip = sc.dataset.limboStripChip;
        sync();
        setLog(LIMBO_DEMO[st.selectedStrip]?.note);
        return;
      }
      const r = e.target.closest(".limbo-row");
      if (r) {
        st.selectedRow = r.dataset.limboItem;
        sync();
        setLog(
          st.selectedRow === "claude-checkout" && st.answered
            ? `Claude session answered ("${st.answered}") directly from Limbo.`
            : LIMBO_DEMO[st.selectedRow]?.note,
        );
      }
    });

    sync();
  }

  function bindCopyEmail() {
    document.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-copy-email]");
      if (!btn) return;
      const email = btn.dataset.copyEmail;
      if (!email) return;
      const done = () => {
        btn.textContent = "Copied ✓";
        btn.classList.add("is-copied");
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("is-copied");
        }, 1800);
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(email).then(done, done);
      } else {
        done();
      }
    });
  }

  bindTheme();
  bindClock();
  bindSpecular();
  bindNavigation();
  bindReveal();
  bindLimbo();
  bindCopyEmail();
  applyTheme(getTheme());
})();
