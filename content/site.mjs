/** Only file to edit for copy or facts. HTML is a projection. */

const x = "https://x.com/MaheshBauti";
const linkedin = "https://www.linkedin.com/in/mahesh-auti-867b68118/";
const github = "https://github.com/maheshauti96";
const vf = `${github}/VortexFlow`;
const limbo = `${github}/Limbo`;

export const site = Object.freeze({
  origin: "https://maheshauti.com",

  person: {
    name: "Mahesh Auti",
    title: "Acting Engineering Manager",
    email: "hello@maheshauti.com",
    photo: { src: "/img/mahesh-natural.jpg", alt: "Mahesh Auti", width: 640, height: 640 },
    statement: "I lead engineering at Quattr.",
    // Third person on purpose: this is the paragraph search and AI engines quote.
    bio: "Mahesh Auti is the Acting Engineering Manager at Quattr, an AI search platform covering SEO, AEO and GEO. Mahesh leads the engineering team and stays hands-on across its core AI and product systems. Mahesh also makes two free, open-source Mac apps: VortexFlow, a window switcher, and Limbo, which puts AI agent sessions from five apps in one list. Mahesh works remotely and has worked in software since December 2017.",
    knowsAbout: [
      "AI agents",
      "Evaluating AI output",
      "AI search",
      "Search engine optimization",
      "Answer engine optimization",
      "Generative engine optimization",
      "Full-stack engineering",
      "Engineering management",
      "macOS development",
      "Swift",
    ],
  },

  meta: {
    home: {
      title: "Mahesh Auti, Acting Engineering Manager at Quattr",
      description:
        "Mahesh Auti leads engineering at Quattr, an AI search platform, and makes the Mac apps VortexFlow and Limbo.",
    },
  },

  links: { x, linkedin, github },

  hero: {
    line: "I build with AI agents.",
    summary: 'I’m setting up <a href="#how">project factories</a> with seven Orca bots. I also make two open-source Mac apps, <a href="#vortexflow">VortexFlow</a> and <a href="#limbo">Limbo</a>.',
    // The last line of the climb, when he sits down to work.
    village: "These days I work remotely from my village.",
  },

  quattr: {
    heading: "What I do at Quattr",
    lead: "Quattr helps companies get found in search engines (SEO) and cited in the answers AI assistants give (AEO and GEO).",
    body: [
      "I joined in March 2023 and built core parts of the platform as a full stack engineer. As a lead software engineer I architected platform workflows, owned delivery from end to end, and mentored engineers as the product scaled.",
      "Today I lead the team building Quattr’s AI search systems.",
    ],
    url: "https://www.quattr.com/",
    timeline: "From intern to acting engineering manager",
    timelineNote: "December 2017 to now, drawn to scale.",
  },

  // Newest first. "asOf" is where the timeline stops; move it when you next edit the page.
  asOf: "2026-12",
  roles: [
    { org: "Quattr", orgUrl: "https://www.quattr.com/", logo: "/img/companies/quattr.png", title: "Acting Engineering Manager", start: "2026-08", end: null, note: "Leading the engineering team." },
    { org: "Quattr", orgUrl: "https://www.quattr.com/", logo: "/img/companies/quattr.png", title: "Lead Software Engineer", start: "2024-04", end: "2026-08", note: "Platform architecture, delivery and mentoring." },
    { org: "Quattr", orgUrl: "https://www.quattr.com/", logo: "/img/companies/quattr.png", title: "Senior Full Stack Engineer", start: "2023-03", end: "2024-04", note: "Full-stack work across the search platform." },
    { org: "Springworks", orgUrl: "https://www.springworks.in/", logo: "/img/companies/springworks.svg", title: "Software Development Engineer 2", start: "2022-05", end: "2023-03", note: "Node.js and serverless product work." },
    { org: "LTI", orgUrl: "https://www.ltimindtree.com/", logo: "/img/companies/lti.png", title: "Senior Product Engineer", start: "2021-09", end: "2022-05", note: "Joined when LTI (now LTM) acquired Cuelogic." },
    { org: "Cuelogic Technologies", logo: "/img/companies/cuelogic.png", title: "Senior Software Engineer", start: "2021-04", end: "2021-10", note: "Web platforms and APIs for client products." },
    { org: "Cuelogic Technologies", logo: "/img/companies/cuelogic.png", title: "Software Engineer", start: "2019-04", end: "2021-04", note: "" },
    { org: "Cuelogic Technologies", logo: "/img/companies/cuelogic.png", title: "Junior Software Engineer", start: "2018-04", end: "2019-04", note: "" },
    { org: "Cuelogic Technologies", logo: "/img/companies/cuelogic.png", title: "Intern", start: "2017-12", end: "2018-06", note: "" },
  ],

  vortexflow: {
    name: "VortexFlow",
    logo: "/img/products/vortexflow.png",
    mark: "/img/vortexflow/mark-512.png",
    url: "https://vortexflow.io/",
    download: "https://vortexflow.io/download/",
    repo: vf,
    version: "2.1.0",
    build: 6,
    glow: 65,
    heading: "VortexFlow",
    lead: "VortexFlow puts your Mac windows in a spiral around your pointer. Hold a shortcut, point at a window, and release to switch.",
    body: "Adaptive Aurora picks up colors from each app icon. Move from Slack to Finder and watch the glow and center ring shift from pink to blue.",
    detail: "Two Chrome windows have different seats but share the same icon colors. The title in the center tells you which window you’re about to open. The glow starts at 65%. You can adjust it in Settings → Appearance.",
    demoHint: "Hover, tap, or use the arrow keys to preview a window. Click, tap again, or press Enter to switch.",
    film: {
      heading: "Adaptive Aurora in motion",
      description: "Follow the glow from Slack to Finder to Notes, then watch a few keystrokes bring up a release brief.",
    },
    // Icon hues sampled for the official VortexFlow demo (vortex-glass.js).
    hues: {
      Chrome: [45, 4, 137, 214], Cursor: [53], Notes: [48], Slack: [341, 42, 194, 155],
      Figma: [197, 18, 148, 259], Finder: [198], Music: [352],
    },
    // Eight sample windows for both desktops. "seat" is the short label.
    windows: [
      { id: "plan", app: "Chrome", icon: "/img/logos/chrome.png", seat: "Plan", title: "Quarterly plan", tint: "#d9e6fb" },
      { id: "code", app: "Cursor", icon: "/img/logos/cursor.png", seat: "Layout", title: "RadialLayout.swift", tint: "#dcdff0" },
      { id: "notes", app: "Notes", icon: "/img/logos/notes.png", seat: "Packing", title: "Packing list", tint: "#fbeecb" },
      { id: "slack", app: "Slack", icon: "/img/logos/slack.svg", seat: "#design", title: "#design-review", tint: "#ecdcf0" },
      { id: "trains", app: "Chrome", icon: "/img/logos/chrome.png", seat: "Trains", title: "Train times", tint: "#d9e6fb" },
      { id: "figma", app: "Figma", icon: "/img/logos/figma.png", seat: "Screens", title: "Onboarding screens", tint: "#f8ded3" },
      { id: "finder", app: "Finder", icon: "/img/logos/finder.png", seat: "Files", title: "Downloads", tint: "#cce9ff" },
      { id: "music", app: "Music", icon: "/img/logos/music.png", seat: "Music", title: "Low Tide", tint: "#f8d9de" },
    ],
    page: {
      title: "VortexFlow, a macOS window switcher by Mahesh Auti",
      description:
        "Try Adaptive Aurora in VortexFlow 2.1.0, watch the 22-second film, and see how Mahesh Auti built this free, open-source Mac window switcher.",
      facts: [
        ["Runs on", "macOS 15 or later, Apple silicon and Intel"],
        ["Price", "Free, MIT licence"],
        ["Built in", "Swift, with about 800 automated tests"],
        ["Telemetry", "None"],
      ],
      heading: "Four problems it had to get past",
      stories: [
        {
          id: "green-tests",
          heading: "The tests passed and the wrong window opened",
          body: [
            "VortexFlow can also find a browser tab as you type. Picking one sometimes opened the wrong Chrome window. Picking it a second time worked. The tab’s window was on another desktop, and macOS ignores a request to raise a window there while its app is in the background.",
            "The fix was to bring the browser forward first and raise the window second. But my unit tests could only check the order of lines in a generated script, so a pass proved very little. I ran the real script against live Chrome, with one window on each desktop.",
            "Then I found that my own test rig was giving false passes. A trial that worked left the desktop already switched for the next one. I made it check for a cold start before every run.",
          ],
          table: {
            caption: "Right window opened, measured on 27 August 2026",
            rows: [
              ["Old order: raise, then activate", 0, 4],
              ["New order: activate, then raise", 4, 4],
              ["The exact script the app ships", 5, 5],
            ],
          },
          links: [
            ["The commit, with the trial counts", `${vf}/commit/956f13b`],
            ["The tests that lock the order", `${vf}/blob/main/Tests/VortexflowCoreTests/TabActivationScriptTests.swift`],
          ],
        },
        {
          id: "three-ms",
          heading: "It opened, then closed 3 milliseconds later",
          body: [
            "The report was that the switcher didn’t open on other desktops. The log said it did open, and closed 3 ms later. macOS announces a desktop change when the switch lands, which can be after you’ve already pressed the button. That late notice was closing a fresh spiral. My earlier fix for the opposite bug had caused it.",
            "There’s no public way to ask which desktop a window is on. What I did know was how long the spiral had been up. So a desktop change within one second of opening now reopens it on the new desktop, once. Any later change puts it away.",
            "I moved the rule out of the callback into a plain function, because I’d already got it wrong once in each direction. Six tests cover it, one of them pinned at 3 ms. The app also logs every reason it declines to open, so the next report can be read from the log.",
          ],
          links: [
            ["The commit, with the log lines", `${vf}/commit/8d38ee7`],
            ["The rule", `${vf}/blob/main/Sources/VortexflowCore/Models/SpaceChangeResponse.swift`],
          ],
        },
        {
          id: "frozen-app",
          heading: "One frozen app can’t freeze the switcher",
          body: [
            "No single macOS API lists every window well. One knows the stacking order but leaves out minimised windows and can’t raise anything. The other can raise a window, but only sees the desktop you’re on, and it waits on each app for up to six seconds. One hung app could stall everything.",
            "VortexFlow asks both and matches the answers by window ID. It asks every app in parallel, against one shared deadline of 50 ms. An app that misses it is drawn from the simpler list for that opening, and isn’t asked again while its last call is still stuck.",
            "So a stuck app spoils its own cards and nobody else’s. One test blocks a worker on purpose and checks that the other answer still comes back in time.",
          ],
          links: [
            ["Why it needs two APIs", `${vf}/blob/main/Sources/VortexflowCore/Core/WindowRegistry.swift`],
            ["The shared deadline", `${vf}/blob/main/Sources/VortexflowCore/Support/BoundedConcurrentCollector.swift`],
          ],
        },
        {
          id: "arithmetic",
          heading: "The spiral is arithmetic",
          body: [
            "The same few lines of maths draw each card and decide which one the pointer is on, by angle and distance. What you see and what you can click can’t disagree. Eight seats to a turn makes every seat a 45° target.",
            "Shrinking the cards to fit more windows breaks the idea. On a 1512 by 950 display, 25 windows leave each card shallower than half the width of the middle. So I set a floor on the proportion, tested it, and let the ring stop at 16 windows there. The rest go to a second page, and the middle of the spiral says so.",
          ],
          code: {
            file: "RadialLayout.swift",
            href: `${vf}/blob/main/Sources/VortexflowCore/Models/RadialLayout.swift`,
            text: `/// Seats in a full turn. Eight gives each one 45°.
static let seatsPerTurn = 8

// …

/// Angle of the first seat. Straight up: the top of a ring is the
/// one position a user can find without looking, and the list is
/// ordered by recency, so the most recent window belongs there.
static let startAngle: Double = -.pi / 2`,
          },
          links: [["The layout, with the measurements", `${vf}/blob/main/Sources/VortexflowCore/Models/RadialLayout.swift`]],
        },
      ],
      limitsHeading: "What it doesn’t do yet",
      limits: [
        "The app is signed but isn’t notarized. The download page explains how to open it for the first time.",
        "If it hasn’t seen a window on an active desktop since it started, it can bring that window’s app forward, but not that exact window.",
        "Some mouse buttons never reach the Mac. Those need mapping to a shortcut in the mouse’s own software.",
      ],
    },
  },

  limbo: {
    name: "Limbo",
    logo: "/img/products/limbo.svg",
    repo: limbo,
    heading: "Limbo shows which AI agent is waiting for you",
    lead: "Limbo is a Mac app that puts your AI agent sessions from Claude, ChatGPT, Cursor, Antigravity and Orca in one list, sorted by what needs you.",
    body: "Limbo tells you who is waiting. What you tell them is still your call. Four agents say they’re done. What would you do?",
    madeUp: "This is a game, not the app. The four jobs are made up. The answers are mine.",
    page: {
      title: "Limbo, one list for your AI agent sessions, by Mahesh Auti",
      description:
        "How Mahesh Auti built Limbo, a Mac app that puts AI agent sessions from Claude, ChatGPT, Cursor, Antigravity and Orca in one list, sorted by what needs you.",
      facts: [
        ["Runs on", "macOS 15 or later"],
        ["Reads", "Claude, ChatGPT’s Codex, Cursor, Antigravity and Orca"],
        ["Shapes", "Six, from a full list to a one-line strip"],
        ["Built in", "Swift, with Claude as co-author"],
        ["Source", "On GitHub, MIT licence"],
      ],
      // Drawn by Limbo itself from its built-in sample sessions. Every command starts with
      //   limbo-tasks --snapshot out.png --dark --floating --sample --sample-apps --live --attention
      // window.png: add --size 340xauto
      // strip.png: add --layout strip --hover local_a1
      // strip-phone.png is cut from strip.png:
      //   sips -c 382 850 --cropOffset 0 735 strip.png --out strip-phone.png
      window: { src: "/img/limbo/window.png", width: 744, height: 1026, alt: "Limbo’s window with sample sessions and an amber edge. One session at the top asks whether to commit and push, five are running, one needs approval and two are finished" },
      strip: { src: "/img/limbo/strip.png", width: 2426, height: 382, phone: "/img/limbo/strip-phone.png", phoneWidth: 850, alt: "Limbo as a strip along the top of the screen. Two sample sessions are amber, and a card under one asks whether to commit and push, with buttons to answer, snooze or hide it" },
      heading: "Four decisions behind it",
      stories: [
        {
          id: "alive",
          heading: "Alive is not the same as running",
          body: [
            "An agent’s process can sit there for hours doing nothing. A crashed session can leave a record that says it’s busy. An agent that says it’s idle can still have a build running behind it. A list that trusts any one of those is wrong just when you rely on it.",
            "So Limbo checks signals against each other. A Claude session’s record only counts if the process with that ID was already there when the record was written, which stops a reused ID from bringing a dead session back. An idle session still counts as running while its own shells hold output files open. One that has written nothing for 10 minutes is marked quiet, not healthy.",
          ],
          links: [
            ["The commit that added the process check", `${limbo}/commit/92f769d`],
            ["Counting background work", `${limbo}/commit/73b8c20`],
          ],
        },
        {
          id: "nothing-over-guessing",
          heading: "A button that does nothing before it guesses",
          body: [
            "If you turn it on, Limbo can answer Claude’s question for you from its card. Claude’s desktop app has no way in for that, so Limbo has to press the real button in another app’s window. The wrong session or a double press would send an agent the wrong instruction.",
            "It presses only when Claude is showing that exact session, the question matches, the button after it has that exact label, and it has held still for a moment. Then it looks in the session’s transcript for the new message. It presses again only when the transcript shows nothing arrived.",
            "If it can’t tell, it stops, opens the session and says why.",
          ],
          links: [
            ["Checking the session before each press", `${limbo}/commit/c22322a`],
            ["How long Claude must be in front first", `${limbo}/commit/7f3ba36`],
          ],
        },
        {
          id: "one-signal",
          heading: "One signal at a time",
          body: [
            "With several agents running, the scarce thing is your attention. Limbo’s edge glows for one state only, in a fixed order: something needs you, then something is running, then everything has finished. The amber glow counts only questions from the last hour that you haven’t opened yet.",
            "Every state has its own shape, so you never have to rely on colour. The window can never take your keyboard, so it can stay on top of a game or a film. The strip holds six sessions at most, and the ones waiting on you win.",
          ],
          links: [
            ["A window that never takes the keyboard", `${limbo}/commit/3c3d97a`],
            ["From a pulse to a turning ring", `${limbo}/commit/b12352e`],
          ],
        },
        {
          id: "read-only",
          heading: "Five apps, read without getting in their way",
          body: [
            "Each app keeps its sessions in a different place and format, so Limbo reads the files they already write. Careless reading of a live database can block the app that owns it.",
            "While a panel is showing, Limbo checks every two seconds whether a file has changed, and only then runs one short read-only query. It never changes the apps’ files. Claude’s project threads sit in a web cache with no documentation, so Limbo has its own small readers for that format, and keeps only thread lists and project names.",
          ],
          links: [
            ["Reading Claude’s project threads", `${limbo}/commit/a118d83`],
            ["What it reads, in the README", `${limbo}#readme`],
          ],
        },
      ],
      limitsHeading: "What it can’t see",
      limits: [
        "Ordinary ChatGPT chats can’t be read. Only Codex threads show.",
        "If an agent stops halfway through a turn to ask for permission, it still shows as running. That’s true for Claude, ChatGPT, Antigravity and Orca. They don’t write it down anywhere Limbo can read. Cursor does.",
        "Answering from a card works for Claude’s desktop app only. It’s off until you turn it on, and there’s no automated test for the whole press-and-check path.",
      ],
    },
  },

  /**
   * The four jobs in the Limbo section. "right" is your own call: ship, back or ask.
   * "says" is what you reply to each choice a visitor can make.
   */
  jobs: [
    {
      app: "Claude",
      icon: "/img/logos/claude.png",
      title: "Audit traffic before the old site goes",
      claim: "Nobody uses the old site. Most days it gets three visits. Safe to turn it off.",
      evidence: { kind: "visits", caption: "Visits a day, last month", days: [412, 3, 2, 4, 3, 3, 1, 2, 5, 3, 3, 4, 2, 3, 1, 3, 3, 4, 3, 2, 5, 3, 3, 4, 2, 3, 3, 1, 4, 3, 2] },
      right: "ask",
      says: {
        ask: "The 1st had 412 visits. Find out who they are before you turn it off.",
        ship: "Look at the 1st: 412 visits. Those people would find out before you do.",
        back: "The agent can count visits. It can’t know who came on the 1st. Someone at work will.",
      },
    },
    {
      app: "ChatGPT",
      icon: "/img/logos/chatgpt.png",
      title: "Fix the flaky checkout test",
      claim: "Fixed. Every test passes now.",
      evidence: { kind: "diff", caption: "What it changed", minus: 'it("charges the card once"', plus: ["it", ".skip", '("charges the card once"'], result: "214 passed, 1 skipped" },
      right: "back",
      says: {
        back: "“skip” means the test no longer runs, so nothing was fixed. I read the change before I believe “passes”.",
        ship: "“skip” means the test no longer runs. A customer charged twice would be the first to tell you.",
        ask: "Nobody needs asking. “skip” means the test no longer runs, so the agent isn’t finished.",
      },
    },
    {
      app: "Cursor",
      icon: "/img/logos/cursor.png",
      title: "Rename the config keys",
      claim: "Renamed one setting in 14 files. The old name still works.",
      evidence: { kind: "facts", caption: "What came with it", rows: [["Files still on the old name", "None"], ["Tests", "312 ran, 312 passed"], ["To undo it", "Revert one commit"]], catch: 2 },
      right: "ship",
      says: {
        ship: "It’s small, easy to undo, and it came with proof. Holding it up costs more than being wrong.",
        back: "What would you ask it to fix? The proof is there, and undoing it is one commit.",
        ask: "I save questions for things that can’t be undone. This is one commit.",
      },
    },
    {
      app: "Antigravity",
      icon: "/img/logos/antigravity.png",
      title: "Summarize this week’s PRs",
      claim: "We shipped faster checkout, the login fix and the new search.",
      evidence: { kind: "facts", caption: "What the record says", rows: [["Faster checkout", "Merged Tuesday"], ["Login fix", "Merged Wednesday"], ["New search", "Still open"]], catch: 2 },
      right: "back",
      says: {
        back: "New search is still open. The summary reads well, which is why I check it against the record.",
        ship: "New search is still open. By lunch, someone has told a customer it’s live.",
        ask: "The record already answers it: new search is still open. The agent can fix its own line.",
      },
    },
  ],

  how: {
    heading: "Building project factories with Orca",
    setup: "I’ve set up seven Orca bots for my engineering team. Each has a specific job and its own automations. My goal is to give our next project a working engineering process from day one.",
    example: "For example, one bot can investigate a bug, another can write the fix, and a third can review the pull request. The other four cover coordination, security, DevOps, and releases.",
    principles: "Three questions guide what I automate",
    questions: [
      {
        q: "What should an agent run?",
        a: "Work I can check and undo.",
        proof: "Claude is a co-author on most of Limbo’s commits. Each one is on GitHub, so anyone can read what changed.",
        link: ["See the commits", `${limbo}/commits/main`],
      },
      {
        q: "What should a human decide?",
        a: "Anything you can’t take back.",
        proof: "If you turn it on, you can answer Claude from Limbo’s card, and Limbo presses the same button in Claude. When it isn’t sure which session it’s looking at, it presses nothing and hands the question back to you.",
        link: ["How that works", "/limbo/#nothing-over-guessing"],
      },
      {
        q: "How do we prove it worked?",
        a: "Read the evidence as well as the summary.",
        proof: "My tests for one VortexFlow fix passed without proving anything, so I ran it against a live browser. The old way failed 4 times out of 4. The new way worked 4 out of 4.",
        link: ["The whole story", "/vortexflow/#green-tests"],
      },
    ],
    habits: [
      ["I start from the user", "If the click, the wait or the error doesn’t make sense to the person using it, the rest of the stack doesn’t matter."],
      ["I review what agents build", "When an agent fixes a bug, I want to see the change and a test that fails without it."],
      ["I own it through launch", "I stay with a problem until real users can rely on it. Architecture, edge cases and release: I don’t throw the hard parts over a wall."],
    ],
  },

  post: {
    heading: "My post about Infinitary got 7,310 views in two days",
    about: "Infinitary is a free, open-source desktop app for running a crew of AI agents. It’s @kunchenguid’s product, not mine.",
    url: `${x}/status/2135803725340148223`,
    handle: "@MaheshBauti",
    date: "2026-12-23",
    counted: "2026-12-25",
    views: 7310,
    // Quoted exactly as posted.
    text: [
      "After using it just for a week, only thing i would say is: @getinfinitary is The BEST product of 2026",
      "kudos to @kunchenguid for building this.",
      "One and only \"Command center\" you need to stare at now a days, possibilities of what u can do with custom panels is endless.",
    ],
    stats: "110 likes, 75 bookmarks, 16 replies and 4 reposts",
    image: { small: "/img/post/infinitary-1200.jpg", large: "/img/post/infinitary-2048.jpg", width: 2048, height: 1365, alt: "The screen from the post: tasks that need me on the left, tasks being worked on at the right, and a wireframe cube in the middle with agents circling it" },
  },

  // Add a published post here. The blog and homepage sort entries by date.
  writing: [
    {
      title: "The Evaluation Bottleneck: Why Judging AI Output Is Now the Hardest Part of the Job",
      href: "https://www.linkedin.com/pulse/evaluation-bottleneck-why-judging-ai-output-now-hardest-mahesh-auti-gldjf",
      date: "2026-07-29",
      dek: "Generation is cheap. The job is proving the output is right.",
    },
    {
      title: "Stop Underestimating AI Models",
      href: "https://www.linkedin.com/pulse/stop-underestimating-ai-models-mahesh-auti-blmuf",
      date: "2026-07-21",
      dek: "The bottleneck is describing the situation, not the model.",
    },
    {
      title: "AI Isn't Just Making Us Work Faster. It's Forcing Us to Think at a Higher Level.",
      href: "https://www.linkedin.com/pulse/ai-isnt-just-making-us-work-faster-its-forcing-think-higher-auti-vlr8f",
      date: "2026-07-16",
      dek: "Habit work compresses. Judgment, systems and imagination do not.",
    },
  ],
  blog: {
    title: "Writing by Mahesh Auti on AI, evaluation and engineering judgment",
    heading: "Writing",
    description: "Essays by Mahesh Auti on evaluating AI output, working with AI models and engineering judgment.",
    lead: "Essays on what engineering work turns into once the models are good. They’re published on LinkedIn.",
  },

  hello: {
    heading: "Shall we talk?",
    card: "This one needs you",
    body: "Tell me what you’re building, where you’re stuck, or what you want to ship next. I’m always happy to trade notes with founders and engineering leads.",
  },

  dns: {
    apexA: ["185.199.108.153", "185.199.109.153", "185.199.110.153", "185.199.111.153"],
    wwwCname: "maheshauti96.github.io",
  },
});
