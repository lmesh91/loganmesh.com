type TerminalItem = {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  draft: boolean;
  date?: string;
  status?: string;
  featured?: boolean;
  url: string;
  type: "blog" | "project";
};

type TerminalData = {
  blog: TerminalItem[];
  projects: TerminalItem[];
};

export {};

const terminalRoot = document.getElementById("screen") as HTMLElement | null;
const dataEl = document.getElementById("terminal-data");

if (!terminalRoot || !dataEl?.textContent) {
  throw new Error("Terminal root or data payload is missing.");
}

const terminalScreen = terminalRoot;
const terminalData = JSON.parse(dataEl.textContent) as TerminalData;

let commandHistory: string[] = [];
let historyIndex = -1;
let activeInput: HTMLElement | null = null;
let terminalInitialized = false;

const state = {
  cwd: "~/site",
};

function isMobileTerminal(): boolean {
  return window.matchMedia("(max-width: 560px), (pointer: coarse)").matches;
}

function escapeHTML(value: string): string {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function color(text: string, cls: string): string {
  return `<span class="${cls}">${escapeHTML(text)}</span>`;
}

function cmdButton(command: string, label = command): string {
  return `<button class="terminal-command" type="button" data-command="${escapeHTML(command)}">${escapeHTML(label)}</button>`;
}

function link(url: string, label: string): string {
  return `<a class="terminal-link" href="${escapeHTML(url)}">${escapeHTML(label)}</a>`;
}

function line(text = "", cls = ""): HTMLElement {
  const div = document.createElement("div");
  div.className = `line ${cls}`;
  div.innerHTML = text;
  terminalScreen.appendChild(div);
  scrollBottom();
  return div;
}

function blank(): void {
  const div = document.createElement("div");
  div.className = "blank";
  terminalScreen.appendChild(div);
  scrollBottom();
}

function scrollBottom(): void {
  terminalScreen.scrollTop = terminalScreen.scrollHeight;
}

function focusInput(): void {
  if (!activeInput || isMobileTerminal()) return;
  activeInput.focus({ preventScroll: true });
  placeCaretEnd(activeInput);
}

function placeCaretEnd(el: HTMLElement): void {
  const range = document.createRange();
  const sel = window.getSelection();
  range.selectNodeContents(el);
  range.collapse(false);
  sel?.removeAllRanges();
  sel?.addRange(range);
}

function currentCommandText(): string {
  return activeInput ? activeInput.textContent?.replace(/\u00a0/g, " ").replace(/\u200B/g, "") ?? "" : "";
}

function setCurrentCommand(text: string): void {
  if (!activeInput) return;
  activeInput.textContent = text || "\u200B";
  placeCaretEnd(activeInput);
}

function appendPrompt(): void {
  const row = document.createElement("div");
  row.className = "line input-line";
  const mobile = isMobileTerminal();
  const editable = mobile
    ? `<span class="current-input mobile-disabled-input" aria-hidden="true"></span>`
    : `<span class="current-input" contenteditable="true" spellcheck="false" autocapitalize="none" role="textbox" aria-label="Terminal command input"></span>`;
  row.innerHTML =
    `<span class="prompt">guest@loganmesh</span>` +
    `<span>:<span class="cwd">${state.cwd}</span>$&nbsp;</span>` +
    editable;
  terminalScreen.appendChild(row);
  activeInput = row.querySelector(".current-input");
  activeInput!.textContent = "\u200B";
  if (!mobile) {
    activeInput!.addEventListener("keydown", handleInputKeydown);
    activeInput!.addEventListener("paste", handlePaste);
  }
  scrollBottom();
  focusInput();
}

function freezePrompt(commandText: string): void {
  const text = String(commandText || "").replace(/\u200B/g, "");
  if (!activeInput) return;
  const row = activeInput.closest(".input-line");
  if (!row) return;
  row.innerHTML =
    `<span class="prompt">guest@loganmesh</span>` +
    `<span>:<span class="cwd">${state.cwd}</span>$&nbsp;</span>` +
    `<span class="cmdtext">${escapeHTML(text)}</span>`;
  activeInput = null;
}

function resetTerminal(command?: string): void {
  terminalScreen.innerHTML = "";
  activeInput = null;
  if (terminalScreen.dataset.quietInit !== "true") {
    line("Welcome to loganmesh.com.", "green");
    line(`Type ${cmdButton("help")} or tap a command below.`, "dim");
    blank();
  }
  appendPrompt();
  const commandToRun = command ?? terminalScreen.dataset.defaultCommand ?? "about";
  if (commandToRun) {
    setCurrentCommand(commandToRun);
    executeCommand(commandToRun);
  }
}

function initializeTerminal(): void {
  if (terminalInitialized) return;
  terminalInitialized = true;
  const initialCommand = new URLSearchParams(window.location.search).get("cmd") || undefined;
  resetTerminal(initialCommand);
}

function initializeWhenVisible(): void {
  if (terminalScreen.dataset.deferInit !== "true") {
    initializeTerminal();
    return;
  }

  const scrollRoot = terminalScreen.closest<HTMLElement>(".screen") ?? document.documentElement;
  const bottomThreshold = 16;

  const isAtBottom = (): boolean => {
    return scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - bottomThreshold;
  };

  const tryInitialize = (): void => {
    if (!isAtBottom()) return;
    scrollRoot.removeEventListener("scroll", tryInitialize);
    initializeTerminal();
  };

  window.setTimeout(() => {
    scrollRoot.addEventListener("scroll", tryInitialize, { passive: true });
    tryInitialize();
  }, 600);
}

function renderCommandPalette(): void {
  line('<span class="green">clickable commands:</span>');
  line(
    [
      cmdButton("help"),
      cmdButton("about"),
      cmdButton("resume"),
      cmdButton("projects"),
      cmdButton("blog"),
      cmdButton("contact"),
      cmdButton("clear"),
    ].join("  "),
    "command-palette",
  );
}

function help(): void {
  line("Available commands:", "green");
  const wrapper = document.createElement("div");
  wrapper.className = "command-list";
  const rows = [
    ["help", "show this command list"],
    ["about", "print a message about myself"],
    ["resume", "open my resume (PDF)"],
    ["projects", "list project entries"],
    ["blog", "list blog post entries"],
    ["open [slug]", "open a project or blog page"],
    ["contact", "show contact links"],
    ["clear", "clear terminal"],
    ["reboot", "reset terminal"],
  ];

  for (const [cmd, desc] of rows) {
    const b = document.createElement("button");
    b.className = "terminal-command";
    b.type = "button";
    b.dataset.command = cmd;
    b.textContent = cmd;
    const d = document.createElement("span");
    d.className = "dim";
    d.textContent = desc;
    wrapper.appendChild(b);
    wrapper.appendChild(d);
  }

  terminalScreen.appendChild(wrapper);
  scrollBottom();
}

const RESUME_URL = "/resume.pdf";

type ResumeEntry = {
  label: string;
  text: string;
  bullets?: string[];
};

type ResumeSection = {
  title: string;
  entries: ResumeEntry[];
};

// Mirrors the PDF built from resume/resume.tex. Keep the two in sync.
const resumeSections: ResumeSection[] = [
  {
    title: "Education",
    entries: [
      { label: "University of Florida", text: "B.S. in Mathematics, B.S. in Computer Science, expected May 2029" },
      { label: "Honors", text: "4.0 GPA, Dean's List, President's Honor Roll" },
      { label: "Courses", text: "Introduction to Combinatorics 2, Linear Algebra, Data Structures and Algorithms" },
    ],
  },
  {
    title: "Experience",
    entries: [
      {
        label: "Bloomberg",
        text: "Software Engineer Intern, Engineering Core Products – Fixed Income Discoverability (June 2026 – August 2026, New York, NY / Princeton, NJ)",
        bullets: [
          "Designed and developed manual update and automated retry systems for a fixed income corporate action ETL pipeline to improve resiliency and reduce maintenance time for developers.",
          "Built and deployed an intuitive React/TypeScript interface used by engineers to manually update corporate action documents.",
          "Implemented the supporting Python service and Kafka consumer, normalizing update notifications and enriching missing fields from an internal SQL database or upstream APIs before downstream processing.",
          "Designed and implemented a pipeline-wide automated retry system, routing failed Kafka messages through tiered delay topics to preserve processing order without repeatedly consuming deferred messages.",
          "Wrote detailed unit and end-to-end testing workflows as well as automated tools to validate code pre- and post-deployment.",
        ],
      },
      {
        label: "Bloomberg",
        text: "Software Engineer Intern, Engineering ICSA – Travel and Expenses (June 2025 – August 2025)",
        bullets: [
          "Implemented and productionized a full-stack workflow for employees to add manual exceptions for specific vendors within a transaction categorization system.",
          "Fine-tuned and benchmarked a Python NLP classifier to automatically categorize credit card transactions based on vendor information, achieving above 75% accuracy.",
        ],
      },
      {
        label: "Bloomberg",
        text: "Software Engineer Intern, Engineering Data Technologies – Crowdsourcing (February 2025 – May 2025)",
        bullets: ["Integrated a chatbot into an internal application for importing structured data from PDF documents."],
      },
    ],
  },
  {
    title: "Awards",
    entries: [
      { label: "Putnam 2025", text: "24/120, top 15% nationally" },
      { label: "SCUDEM X 2025", text: "Outstanding Award" },
      { label: "Gator Quant Hacks 2026", text: "1st Place, Quantitative Puzzles" },
      { label: "M3 Challenge 2024", text: "MathWorks Math Modeling Challenge Semifinalist, $1500 prize" },
    ],
  },
];

const resumeProjects: { slug?: string; label: string; text: string }[] = [
  { slug: "distill", label: "Distill", text: "Learn to write proofs in Lean, with your code translated into English as you go." },
  { slug: "leantex", label: "LeanTeX", text: "Earlier Lean 4 to natural language tool, superseded by Distill." },
  {
    label: "Cryptid",
    text: "Balatro mod (Lua) with over 200,000 downloads and a 25,000-member online community.",
  },
];

const resumeSkills: [string, string][] = [
  ["Languages", "C++, Python, Rust, SQL, Lean, TypeScript/JavaScript, Lua"],
  ["Technologies", "Kafka, React, Avro, LaTeX, Git, Linux"],
];

const LABEL_WIDTH = 24;

function projectLabel(project: { slug?: string; label: string }): string {
  return project.slug ? link(`/projects/${project.slug}`, project.label) : color(project.label, "white");
}

function aboutHeader(mobile: boolean): void {
  line(`${color("#", "faint")} ${color("Logan Mesh", "yellow")}`);
  if (mobile) {
    line(`SWE Intern @ ${color("Bloomberg", "white")}`);
    line(`Math + CS @ ${color("UF", "orange")}`);
    line(`Interested in coding, quant finance, mathematics`);
    line(`${link("mailto:loganmesh91@gmail.com", "email")}  ${link("https://github.com/lmesh91", "github")}  ${link("https://www.linkedin.com/in/lmesh/", "linkedin")}  ${link(RESUME_URL, "resume (pdf)")}`);
  } else {
    line(`${color("role", "cyan")}         SWE Intern @ ${color("Bloomberg", "white")} | Math + CS @ ${color("UF", "orange")}`);
    line(`${color("interests", "cyan")}    Software engineering, quant dev & research, mathematics`);
    line(`${color("contact", "cyan")}      ${link("mailto:loganmesh91@gmail.com", "loganmesh91@gmail.com")}  ${link("https://github.com/lmesh91", "github.com/lmesh91")}  ${link("https://www.linkedin.com/in/lmesh/", "linkedin.com/in/lmesh")}`);
    line(`${color("resume", "cyan")}       ${link(RESUME_URL, "resume.pdf")}`);
  }
  line("");

  line(`${color("##", "faint")} ${color("Summary", "yellow")}`);
  line("I am a sophomore seeking a math and computer science degree at the University of Florida.");
  line("I love working on interesting problems at the intersection of math, computing, and/or finance.");
  line("");
}

function aboutEntry(label: string, text: string, mobile: boolean): void {
  if (mobile) {
    line(label);
    line(text);
  } else {
    // Pad using the visible label length, since the label may already contain markup.
    const visible = label.replace(/<[^>]*>/g, "").replaceAll("&amp;", "&");
    line(`${label}${" ".repeat(Math.max(2, LABEL_WIDTH - visible.length))}${text}`);
  }
}

function aboutBody(mobile: boolean): void {
  for (const section of resumeSections) {
    line(`${color("##", "faint")} ${color(section.title, "yellow")}`);
    for (const entry of section.entries) {
      aboutEntry(color(entry.label, "cyan"), escapeHTML(entry.text), mobile);
      for (const bullet of entry.bullets ?? []) {
        line(`${mobile ? "" : " ".repeat(LABEL_WIDTH)}${color("-", "faint")} ${escapeHTML(bullet)}`);
      }
    }
    line("");
  }

  line(`${color("##", "faint")} ${color("Projects", "yellow")}`);
  for (const project of resumeProjects) {
    aboutEntry(projectLabel(project), escapeHTML(project.text), mobile);
  }
  line("");

  line(`${color("##", "faint")} ${color("Skills", "yellow")}`);
  for (const [label, text] of resumeSkills) {
    aboutEntry(color(label, "cyan"), escapeHTML(text), mobile);
  }
  line("");

  line(`${color("See more:", "green")}  ${cmdButton("resume")}  ${cmdButton("projects")}  ${cmdButton("blog")}  ${cmdButton("contact")}`);
}

function about(): void {
  const mobile = isMobileTerminal();
  aboutHeader(mobile);
  aboutBody(mobile);
}

function resume(): void {
  line(`Opening ${link(RESUME_URL, "resume.pdf")}...`, "dim");
  window.location.assign(RESUME_URL);
}

function projects(): void {
  const entries = terminalData.projects;
  line("slug                 status      title", "green");
  line("----                 ------      -----", "faint");
  if (!entries.length) {
    line("No published project entries. Mark a project draft: false to list it.", "dim");
    return;
  }
  entries.forEach((item) => {
    line(`${cmdButton(`open ${item.slug}`, item.slug.padEnd(21))}${escapeHTML((item.status ?? "unknown").padEnd(12))}${escapeHTML(item.title)}`);
  });
  line("");
  line(`Tap a slug or type ${cmdButton(`open ${entries[0].slug}`)}.`, "dim");
}

function blog(): void {
  const entries = terminalData.blog;
  line("date        slug                 title", "green");
  line("----        ----                 -----", "faint");
  if (!entries.length) {
    line("No published blog entries. Mark a post draft: false to list it.", "dim");
    return;
  }
  entries.forEach((item) => {
    line(`${escapeHTML(item.date ?? "undated")}  ${cmdButton(`open ${item.slug}`, item.slug.padEnd(21))}${escapeHTML(item.title)}`);
  });
  line("");
  line(`Tap a slug or type ${cmdButton(`open ${entries[0].slug}`)}.`, "dim");
}

function findEntry(slug: string): TerminalItem | undefined {
  return [...terminalData.projects, ...terminalData.blog].find((item) => item.slug === slug);
}

function openEntry(slug: string): boolean {
  const item = findEntry(slug);
  if (!item) {
    line(`open: no project or blog slug '${escapeHTML(slug || "")}'`, "red");
    line(`Try ${cmdButton("projects")} or ${cmdButton("blog")}.`, "dim");
    return false;
  }

  window.location.assign(item.url);
  return true;
}

function contact(): void {
  line(`email:     ${link("mailto:loganmesh91@gmail.com", "loganmesh91@gmail.com")}`);
  line(`github:    ${link("https://github.com/lmesh91", "github.com/lmesh91")}`);
  line(`linkedin:  ${link("https://www.linkedin.com/in/lmesh/", "linkedin.com/in/lmesh")}`);
  line(`resume:    ${link(RESUME_URL, "resume.pdf")}`);
}

function unknown(cmd: string): void {
  line(`bash: ${escapeHTML(cmd.split(" ")[0] || "")}: command not found`, "red");
  line(`Run ${cmdButton("help")} for available commands.`, "dim");
}

function executeCommand(raw: string): void {
  const cmd = raw.trim();
  if (!cmd) {
    freezePrompt("");
    appendPrompt();
    return;
  }

  freezePrompt(cmd);
  commandHistory.push(cmd);
  historyIndex = commandHistory.length;

  const parts = cmd.toLowerCase().split(/\s+/);
  const main = parts[0];

  switch (main) {
    case "help":
      help();
      break;
    case "about":
      about();
      break;
    case "resume":
      resume();
      return;
    case "projects":
      projects();
      break;
    case "blog":
      blog();
      break;
    case "contact":
      contact();
      break;
    case "clear":
      terminalScreen.innerHTML = "";
      activeInput = null;
      renderCommandPalette();
      break;
    case "reboot":
      resetTerminal();
      return;
    case "open":
      if (openEntry(parts[1] ?? "")) return;
      break;
    default:
      unknown(cmd);
  }

  if (main !== "clear") blank();
  appendPrompt();
}

function runClickedCommand(cmd: string): void {
  if (!terminalInitialized) return;
  if (!activeInput) appendPrompt();
  setCurrentCommand(cmd);
  executeCommand(cmd);
}

function handleInputKeydown(e: KeyboardEvent): void {
  if (e.key === "Enter") {
    e.preventDefault();
    executeCommand(currentCommandText());
  } else if (e.key === "ArrowUp") {
    if (!commandHistory.length) return;
    e.preventDefault();
    historyIndex = Math.max(0, historyIndex - 1);
    setCurrentCommand(commandHistory[historyIndex] || "");
  } else if (e.key === "ArrowDown") {
    if (!commandHistory.length) return;
    e.preventDefault();
    historyIndex = Math.min(commandHistory.length, historyIndex + 1);
    setCurrentCommand(commandHistory[historyIndex] || "");
  }
}

function handlePaste(e: ClipboardEvent): void {
  e.preventDefault();
  const text = (e.clipboardData || (window as Window & { clipboardData?: DataTransfer }).clipboardData)?.getData("text/plain") ?? "";
  document.execCommand("insertText", false, text.replace(/\r?\n/g, " "));
}

document.addEventListener("click", (e) => {
  const target = e.target as HTMLElement;
  const btn = target.closest<HTMLElement>("[data-command]");
  if (btn) {
    const cmd = btn.getAttribute("data-command");
    if (cmd) runClickedCommand(cmd);
    return;
  }
  if (!isMobileTerminal() && terminalScreen.contains(target)) focusInput();
});

terminalScreen.addEventListener("keydown", (e: KeyboardEvent) => {
  if (isMobileTerminal()) return;
  if (!activeInput || document.activeElement === activeInput) return;
  if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") {
    focusInput();
  }
});

initializeWhenVisible();
