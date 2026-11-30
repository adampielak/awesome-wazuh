#!/usr/bin/env bun
// Daily maintenance of README.md:
//  1. move listed repositories that were archived or deleted to ARCHIVED.md, follow renames,
//  2. read the Wazuh release status, refresh the generated release lines and move pinned
//     links to the newest release of the same major (scripts/versions.ts),
//  3. discover new Wazuh-related GitHub and GitLab projects, score them for quality,
//     usefulness and activity, and add the ones that pass to the matching section,
//  4. add recent technical articles from the Wazuh blog and dev.to,
//  5. refresh the Wazuh Ambassador blog list from the official Wazuh newsroom,
//  6. set the version tag of every entry from data/versions.json and write the pages in versions/,
//  7. report (never edit) dead or redirected non-GitHub links and near misses of the scoring.
// Usage: bun scripts/update.ts [--dry-run] [--repo-dir <path>]
// Env: GITHUB_TOKEN (optional, raises API limits), MIN_STARS (2), QUALITY_MIN (9), MAX_AGE_DAYS (365),
//      MAX_ADD (10), MAX_ARTICLES (3), MAX_REMOVE (5)

import { lookup } from "node:dns/promises";
import { mkdir, readdir, unlink } from "node:fs/promises";
import { parseArgs } from "node:util";
import {
  type Records, type Status, ENTRY, PAGE_DIR, docsVersion, ensureMajorSections, managedRanges, parseReleases,
  pinMoves, releaseBlock, releaseBlockUrls, releaseStatus, replaceBlock, statusBlock, syncRecords, syncTags, versionPages,
} from "./versions";

const MIN_STARS = Number(process.env.MIN_STARS ?? 2);
const QUALITY_MIN = Number(process.env.QUALITY_MIN ?? 9);
const MAX_AGE_DAYS = Number(process.env.MAX_AGE_DAYS ?? 365);
const MAX_ADD = Number(process.env.MAX_ADD ?? 10);
const MAX_ARTICLES = Number(process.env.MAX_ARTICLES ?? 3);
// More archived or deleted repositories than this in one run is more likely an API
// fault than reality: nothing is moved and the run says so.
const MAX_REMOVE = Number(process.env.MAX_REMOVE ?? 5);
const TOKEN = process.env.GITHUB_TOKEN ?? "";
const UA = "awesome-wazuh-updater (+https://github.com/adampielak/awesome-wazuh)";
const BROWSER_UA = { "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36" };
const DAY = 86_400_000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (...a: unknown[]) => console.error(...a);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type Repo = {
  full_name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count?: number;
  pushed_at: string;
  archived: boolean;
  fork: boolean;
  topics?: string[];
  license?: { spdx_id?: string } | null;
  owner: { login: string };
};

// Section headings (exact text) and the keywords that route a repository there. First match wins.
const ROUTES: { heading: string; re: RegExp }[] = [
  { heading: "## Training & Certification", re: /\b(book|packt|course|udemy|certification|exam prep)\b/i },
  { heading: "### Vendor-Specific Rules", re: /\b(rules?|decoders?|ruleset)\b.*\b(fortigate|fortinet|pfsense|opnsense|mikrotik|cisco|palo ?alto|sophos|synology|unifi|pi-?hole|checkpoint|juniper|f5|citrix|vmware|esxi|proxmox|office ?365|m365|azure ad|entra|okta|cloudflare|nginx|apache|iis|postgres|mysql|mssql|oracle|sap|zimbra|exchange|kaspersky|eset|bitdefender|crowdstrike|defender|suricata|zeek|snort|modsecurity|wordpress)\b|\b(fortigate|fortinet|pfsense|opnsense|mikrotik|cisco|palo ?alto|sophos|synology|unifi|pi-?hole|checkpoint|juniper|esxi|proxmox|office ?365|m365|okta|zimbra|kaspersky|eset|bitdefender|crowdstrike|modsecurity)\b.*\b(rules?|decoders?|ruleset)\b/i },
  { heading: "### Labs", re: /\b(home ?lab|homelab|soc ?lab|labs?|cyber ?range|soc[- ](project|environment|stack|in[- ]a[- ]box)|attack simulation|purple team)\b/i },
  { heading: "## Hardening", re: /\b(hardening|cis[- ]benchmarks?|cis-cat|stig)\b/i },
  { heading: "### AI & MCP", re: /\b(mcp|model context protocol|llm|ollama|openai|gpt|langchain|ai[- ]agent|chatbot|copilot|\bai\b)/i },
  { heading: "### Docker", re: /\b(docker|compose|containers?|podman)\b/i },
  { heading: "### Kubernetes", re: /\b(kubernetes|k8s|helm|openshift|eks|aks|gke)\b/i },
  { heading: "### Terraform / OpenTofu", re: /\b(terraform|opentofu|pulumi|cloudformation|bicep)\b/i },
  { heading: "### Configuration Management", re: /\b(ansible|puppet|chef|saltstack|salt state|vagrant|packer)\b/i },
  { heading: "### Alerting", re: /\b(telegram|slack|discord|teams|mattermost|rocket\.?chat|ntfy|gotify|pagerduty|opsgenie|matrix|whatsapp|signal|e-?mail|smtp|webhook)\b/i },
  { heading: "### Threat Intelligence", re: /\b(misp|opencti|virustotal|abuseipdb|threat ?intel\w*|ioc|cti|alienvault|otx|greynoise|shodan|crowdsec)\b/i },
  { heading: "### SOAR", re: /\b(soar|shuffle|n8n|thehive|cortex|dfir[- ]?iris|tines|stackstorm|playbook)\b/i },
  { heading: "### Community Rules", re: /\b(rules?|decoders?|ruleset|sigma|detections?|yara|sca polic\w*|mitre|sysmon)\b/i },
  { heading: "### Custom Integrations", re: /\b(integrat\w*|connector|exporter|forwarder|plugin|grafana|prometheus|zabbix|graylog|splunk|elastic|opensearch|siem bridge|syslog|suricata|zeek|snort|osquery|velociraptor|jira|servicenow|glpi|itop)\b/i },
  { heading: "### Detection & Response", re: /\b(active response|incident response|threat hunting|detect\w*|brute ?force|ransomware|malware|dfir|forensic\w*)\b/i },
  { heading: "### General", re: /\b(lab|home ?lab|tutorial|guide|course|workshop|walkthrough|notes|cheat ?sheet|soc project|learning|training|write-?up)\b/i },
  { heading: "### Utilities", re: /./ },
];

// Articles go to the Guides & Tutorials subsections.
const ARTICLE_ROUTES: { heading: string; re: RegExp }[] = [
  { heading: "### AI & LLM Integration", re: /\b(mcp|model context protocol|llms?|ollama|openai|gpt|langchain|ai[- ]agents?|agentic|chatbot|copilot|machine learning|ai)\b/i },
  { heading: "### Labs", re: /\b(home ?lab|homelab|soc ?lab|lab)\b/i },
  { heading: "### Detection & Response", re: /\b(detect\w*|threat hunting|hunt\w*|incident response|active response|malware|ransomware|brute ?force|attacks?|forensic\w*|dfir)\b/i },
  { heading: "### General", re: /./ },
];

// ---------- HTTP helpers ----------

async function gh(path: string): Promise<any> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": UA,
        ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (res.status === 403 || res.status === 429) {
      const reset = Number(res.headers.get("x-ratelimit-reset") ?? 0) * 1000;
      const wait = Math.min(Math.max(reset - Date.now(), 10_000), 120_000);
      log(`rate limited on ${path}, waiting ${Math.round(wait / 1000)} s`);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`GitHub API ${res.status} on ${path}: ${(await res.text()).slice(0, 200)}`);
    return res.json();
  }
  throw new Error(`GitHub API retries exhausted on ${path}`);
}

// Unauthenticated search allows 10 requests per minute.
const searchPause = () => sleep(TOKEN ? 2_500 : 7_000);

async function search(q: string): Promise<Repo[]> {
  const out: Repo[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await gh(`/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=100&page=${page}`);
    out.push(...r.items);
    await searchPause();
    if (r.items.length < 100 || out.length >= r.total_count) break;
  }
  return out;
}

// Text of a page or API answer, or "" on any failure. Untrusted: only matched against
// patterns, never copied into the list.
async function text(url: string, headers: Record<string, string> = BROWSER_UA, limit = 300_000): Promise<string> {
  const res = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(20_000) }).catch(() => null);
  if (!res?.ok) return "";
  return (await res.text().catch(() => "")).slice(0, limit);
}

async function exists(url: string): Promise<boolean> {
  let res = await fetch(url, { method: "HEAD", headers: BROWSER_UA, redirect: "follow", signal: AbortSignal.timeout(20_000) }).catch(() => null);
  if (res && res.status >= 400 && res.status !== 404) res = await fetch(url, { headers: BROWSER_UA, redirect: "follow", signal: AbortSignal.timeout(20_000) }).catch(() => null);
  return res?.status === 200;
}

// ---------- README model ----------

const repoKey = (s: string) => s.toLowerCase().replace(/\.git$/, "");
const GH_LINK = /https:\/\/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)(?=[/#?)\s]|$)/g;
const NON_REPO_OWNERS = new Set(["orgs", "topics", "sponsors", "features", "marketplace", "settings", "about", "apps"]);

function listedRepos(md: string): Set<string> {
  const set = new Set<string>();
  for (const m of md.matchAll(GH_LINK)) if (!NON_REPO_OWNERS.has(m[1].toLowerCase())) set.add(repoKey(`${m[1]}/${m[2]}`));
  return set;
}

// Index of the line after which a new entry of the section should go: after its last list item.
function insertionLine(lines: string[], heading: string): number {
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start < 0) return -1;
  const level = heading.match(/^#+/)![0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const h = lines[i].match(/^(#+)\s/);
    if (h && h[1].length <= Math.max(level, 3)) { end = i; break; }
  }
  let last = -1;
  for (let i = start + 1; i < end; i++) if (/^- /.test(lines[i])) last = i;
  if (last >= 0) return last;
  // Empty section: after the heading's intro paragraph (or the heading itself).
  let i = start + 1;
  while (i < end && lines[i].trim() === "") i++;
  while (i < end && lines[i].trim() !== "" && !/^#/.test(lines[i])) i++;
  return i - 1;
}

// A renamed repository keeps its line; the URL follows the rename, and so does the label
// when it is the old owner/name.
function applyRename(lines: string[], from: string, to: string): string[] {
  const url = new RegExp(`https://github\\.com/${esc(from)}(?=[/#?)\\s]|$)`, "gi");
  const label = new RegExp(`\\[${esc(from)}\\]\\(https://github\\.com/${esc(to)}`, "i");
  return lines.map((l) => l.replace(url, `https://github.com/${to}`).replace(label, `[${to}](https://github.com/${to}`));
}

function moveRecord(records: Records, from: string, to: string) {
  for (const k of Object.keys(records)) {
    if (k.toLowerCase() !== from.toLowerCase() && !k.toLowerCase().startsWith(`${from.toLowerCase()}/`)) continue;
    const nk = to + k.slice(from.length);
    if (!records[nk]) records[nk] = records[k];
    delete records[k];
  }
}

// ---------- entry formatting ----------

const EN_WORDS = new Set("the and for with to of in on using from your is that this by an a based into via".split(" "));
const FOREIGN_WORDS = new Set("de da do das dos para com uma um em na no que el la los las con por del et le les des une und der die mit für zur ist".split(" "));

// Anything GitHub would turn into a link: URLs, www. hosts, e-mail addresses.
// Applied after markup characters are removed, so markup cannot hide a link.
const NO_LINKS = /\S*(https?:\/\/|www\.)\S*|\S+@\S+\.\S+/gi;

function cleanDescription(raw: string | null): string | null {
  if (!raw) return null;
  let d = raw
    .replace(/:[a-z0-9_+-]+:/g, "")
    .replace(/\p{Extended_Pictographic}|️|‍/gu, "")
    .replace(/[\u2013\u2014]/g, "-")
    // Untrusted text: no links, HTML, code spans or table cells in the list.
    .replace(/[<>\[\]`|*~]/g, "")
    .replace(NO_LINKS, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[-:|,.\s]+/, "");
  if (d.length < 12) return null;
  const letters = d.replace(/[^\p{L}]/gu, "");
  const latin = letters.replace(/[^\p{Script=Latin}]/gu, "");
  if (letters.length && latin.length / letters.length < 0.8) return null; // list is in English
  const words = d.toLowerCase().match(/\p{L}+/gu) ?? [];
  const en = words.filter((w) => EN_WORDS.has(w)).length;
  const foreign = words.filter((w) => FOREIGN_WORDS.has(w)).length;
  if (foreign > en) return null;
  if (words.length >= 8 && en === 0 && !/[,.;:()|&]/.test(d)) return null; // a bare list of tags, not a sentence
  // Keep whole sentences: enough to say what it is, short enough to scan.
  if (d.length > 160) {
    let out = "";
    for (const s of d.split(/(?<=[.!?])\s+/)) {
      if (out.length >= 40 || (out + " " + s).length > 160) break;
      out += " " + s;
    }
    d = out.trim() || d;
    if (d.length > 160) d = d.slice(0, 160).replace(/\s+\S*$/, "").replace(/[,;:\s-]+$/, "") + "...";
  }
  d = d[0].toUpperCase() + d.slice(1);
  if (!/[.!?]$/.test(d)) d += ".";
  return d;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "...", rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', ndash: "-", mdash: "-" };
function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}
const stripTags = (html: string) => decodeEntities(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "));

// Untrusted article title for a link label: plain text, no links, bounded length.
function safeTitle(raw: string): string | null {
  const t = decodeEntities(raw).replace(/[\u2013\u2014]/g, "-").replace(/\p{Extended_Pictographic}|️|‍/gu, "")
    .replace(/[<>\[\]`|*~\\]/g, "").replace(NO_LINKS, "").replace(/\s+/g, " ").trim();
  if (t.length < 8) return null;
  return t.length > 120 ? t.slice(0, 120).replace(/\s+\S*$/, "") + "..." : t;
}

// ---------- Wazuh version classification ----------

// "Wazuh 4.14", "wazuh-manager:4.9.2", "Wazuh v4.x", "Wazuh version 5.0": the version
// must follow "wazuh" directly or through a component word, so "Wazuh client for
// Python 3.10" is not read as Wazuh 3.
const VERSION_RE = /\bwazuh(?:[\s:_\/()-]+(?:manager|agent|server|indexer|dashboard|version|release|docker|image))*[\s:_\/@()-]*v?([345])\.(\d{1,2}|x)\b/gi;

// Major versions named in a text. 3.x next to 4.x is a history note
// ("migrated from 3.13"), so it is dropped. Labels ("5.x pre-release") are applied later
// from the release status.
function wazuhVersions(text: string): string[] {
  const majors = new Set<string>();
  for (const m of text.matchAll(VERSION_RE)) majors.add(m[1]);
  if (majors.has("4")) majors.delete("3");
  return [...majors].sort().map((v) => `${v}.x`);
}

const versionRecord = (versions: string[], where: string, day: string) =>
  versions.length ? { versions, evidence: `${where} names Wazuh ${versions.join(" and ")} (added ${day})` }
    : { scope: "unverified" as const, evidence: `${where} names no Wazuh version (added ${day})` };

// ---------- quality score ----------

type Candidate = {
  name: string; url: string; desc: string | null; stars: number; forks: number; pushed: string;
  license: boolean | null; topics: string[]; owner: string; host: "github" | "gitlab"; readmeUrl?: string;
};

// Course work and personal portfolios are rarely maintained after the deadline.
const SCHOOLWORK = /\b(homework|assignments?|internship|intern|portfolio|capstone|coursework|bootcamp|final[- ]year|university project|college project|thesis)\b/i;
const PERSONAL_LAB = /\b(home ?lab|my (soc|lab|personal)|personal (notes|lab|project)|learning project|soc analyst (home )?lab|soc lab|cyber ?range|practice lab)\b/i;
const OTHER_SIEMS = /\b(splunk|qradar|sentinel|elastic|limacharlie|graylog|chronicle)\b/gi;
const SETUP_HEADING = /^#{1,4}\s*(\d+[.)]\s*)?(installation|install|usage|setup|set up|getting started|quick ?start|deployment|deploy|configuration|how to use|requirements|prerequisites)\b/im;

// Points that need no README: popularity, activity, reuse signals and penalties.
function baseScore(c: Candidate, now = Date.now()): { score: number; why: string[] } {
  const why: string[] = [];
  let s = 0;
  const stars = c.stars >= 100 ? 4 : c.stars >= 30 ? 3 : c.stars >= 10 ? 2 : c.stars >= 3 ? 1 : 0;
  if (stars) { s += stars; why.push(`${c.stars} stars +${stars}`); }
  const age = (now - Date.parse(c.pushed)) / DAY;
  if (age <= 90) { s += 2; why.push("active in 90 days +2"); } else if (age <= 365) { s += 1; why.push("active in a year +1"); }
  if (c.forks >= 5) { s += 1; why.push(`${c.forks} forks +1`); }
  if (c.license) { s += 1; why.push("license +1"); }
  if (SCHOOLWORK.test(`${c.name} ${c.desc ?? ""}`)) { s -= 3; why.push("course work or portfolio -3"); }
  // Usefulness to Wazuh users: a project built for Wazuh beats a general tool that
  // lists it among other SIEMs, and reusable content beats a write-up of one person's lab.
  if (/wazuh/i.test(c.name.split("/").pop()!)) { s += 1; why.push("Wazuh in the repository name +1"); }
  const hay = `${c.name.split("/").pop()!.replace(/[-_]/g, " ")} ${c.desc ?? ""}`;
  if (PERSONAL_LAB.test(hay)) { s -= 2; why.push("personal lab -2"); }
  if (new Set([...(c.desc ?? "").matchAll(OTHER_SIEMS)].map((m) => m[1].toLowerCase())).size >= 2) { s -= 2; why.push("general SIEM tool -2"); }
  return { score: s, why };
}
const README_MAX = 4;

// Share of letters outside the Latin script. The list is in English; a README written
// mostly in another script (Chinese, Cyrillic, Arabic) is of little use to its readers.
function foreignShare(readme: string): number {
  const latin = readme.match(/\p{Script=Latin}/gu)?.length ?? 0;
  const all = readme.match(/\p{L}/gu)?.length ?? 0;
  return all ? (all - latin) / all : 0;
}

// Points from the README: documentation depth, setup instructions, a named Wazuh version.
function readmeScore(readme: string, versions: string[]): { score: number; why: string[] } {
  const why: string[] = [];
  let s = 0;
  if (readme.length >= 3000) { s += 2; why.push("README 3000+ characters +2"); } else if (readme.length >= 1000) { s += 1; why.push("README 1000+ characters +1"); }
  if (SETUP_HEADING.test(readme)) { s += 1; why.push("setup or usage section +1"); }
  if (versions.length) { s += 1; why.push(`names Wazuh ${versions.join(", ")} +1`); }
  return { score: s, why };
}

// Exploits and loaders are not resources for Wazuh users; detection content for them is.
const OFFENSIVE = /\b(exploit|loader|process injection|shellcode|payload|evasion|bypass|remote code execution|rce|c2)\b/i;
const DEFENSIVE = /\b(detect\w*|rules?|decoders?|monitor\w*|hunt\w*)\b/i;
const isOffensive = (d: string) => OFFENSIVE.test(d) && !DEFENSIVE.test(d);

// Reasons a project is never listed, whatever its score. null = it may be scored.
function hardSkip(c: Candidate, listed: Set<string>, listedText: string, excluded: Set<string>, now = Date.now()): string | null {
  const key = c.name.toLowerCase();
  if (listed.has(key) || listedText.includes(c.url.toLowerCase())) return "listed";
  if (excluded.has(key) || excluded.has(c.owner.toLowerCase()) || excluded.has(c.url.toLowerCase())) return "excluded";
  if (c.owner.toLowerCase() === "wazuh") return "official org, curated by hand";
  if (/^awesome[-_]/i.test(c.name.split("/").pop()!)) return "other list";
  if ((now - Date.parse(c.pushed)) / DAY > MAX_AGE_DAYS) return "inactive";
  if (!cleanDescription(c.desc)) return "no usable English description";
  // A topic alone is not enough: generic security projects tag themselves with wazuh.
  if (!/wazuh/i.test(`${c.name} ${c.desc}`)) return "wazuh only in topics";
  if (/\bmirror\b/i.test(c.desc ?? "")) return "mirror";
  if (isOffensive(c.desc ?? "")) return "offensive tooling";
  return null;
}

function route(r: { name: string; desc: string | null; topics?: string[] }): string {
  const hay = `${r.name.split("/").pop()!.replace(/[-_]/g, " ")} ${r.desc ?? ""} ${(r.topics ?? []).join(" ")}`;
  return ROUTES.find((x) => x.re.test(hay))!.heading;
}

const fromRepo = (r: Repo): Candidate => ({
  name: r.full_name, url: r.html_url, desc: r.description, stars: r.stargazers_count, forks: r.forks_count ?? 0,
  pushed: r.pushed_at, license: r.license ? r.license.spdx_id !== undefined : null, topics: r.topics ?? [], owner: r.owner.login, host: "github",
});

type GitLabProject = {
  path_with_namespace: string; web_url: string; description: string | null; star_count: number; forks_count?: number;
  last_activity_at: string; archived?: boolean | null; forked_from_project?: unknown; readme_url?: string | null;
  topics?: string[]; namespace?: { path?: string };
};

// GitLab does not return the license in the search answer, so GitLab projects
// score without that point.
const fromGitLab = (p: GitLabProject): Candidate => ({
  name: p.path_with_namespace, url: p.web_url, desc: p.description, stars: p.star_count, forks: p.forks_count ?? 0,
  pushed: p.last_activity_at, license: null, topics: p.topics ?? [], owner: p.path_with_namespace.split("/")[0], host: "gitlab",
  readmeUrl: p.readme_url ? p.readme_url.replace("/-/blob/", "/-/raw/") : undefined,
});

const entry = (c: { name: string; url: string }, desc: string) => `- 🟡 [${c.name}](${c.url}) - ${desc}`;

// ---------- step 3: project discovery ----------

async function readmeOf(c: Candidate): Promise<string> {
  if (c.host === "gitlab") return c.readmeUrl && /^https:\/\/gitlab\.com\//.test(c.readmeUrl) ? text(c.readmeUrl, { "User-Agent": UA }, 200_000) : "";
  // raw.githubusercontent.com does not count against the API limit; the API finds other file names.
  const raw = await text(`https://raw.githubusercontent.com/${c.name}/HEAD/README.md`, { "User-Agent": UA }, 200_000);
  if (raw) return raw;
  return text(`https://api.github.com/repos/${c.name}/readme`, { Accept: "application/vnd.github.raw", "User-Agent": UA, ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) }, 200_000);
}

type Pick = { c: Candidate; desc: string; heading: string; versions: string[]; score: number; why: string[] };

async function scoreAll(cands: Candidate[], listed: Set<string>, listedText: string, excluded: Set<string>) {
  const picked: Pick[] = [], near: string[] = [];
  const skipped: Record<string, number> = {};
  const skip = (why: string) => (skipped[why] = (skipped[why] ?? 0) + 1);
  for (const c of cands) {
    const hard = hardSkip(c, listed, listedText, excluded);
    if (hard) { skip(hard); continue; }
    const base = baseScore(c);
    if (base.score + README_MAX < QUALITY_MIN - 1) { skip("score too low"); continue; }
    const readme = await readmeOf(c);
    await sleep(300);
    if (readme.length < 300 || !/wazuh/i.test(readme)) { skip("README missing or without Wazuh"); continue; }
    if (foreignShare(readme) > 0.1) { skip("README not in English"); continue; }
    const versions = wazuhVersions(`${c.desc ?? ""}\n${readme}`);
    const rs = readmeScore(readme, versions);
    const score = base.score + rs.score, why = [...base.why, ...rs.why];
    if (score < QUALITY_MIN) {
      skip("score too low");
      if (score === QUALITY_MIN - 1) near.push(`${c.url} (score ${score}: ${why.join(", ")})`);
      continue;
    }
    picked.push({ c, desc: cleanDescription(c.desc)!, heading: route(c), versions, score, why });
  }
  return { picked, near, skipped };
}

async function githubCandidates(): Promise<Candidate[]> {
  const since = new Date(Date.now() - MAX_AGE_DAYS * DAY).toISOString().slice(0, 10);
  const q = `wazuh in:name,description fork:false archived:false stars:>=${MIN_STARS} pushed:>=${since}`;
  const found = await search(q);
  log(`discovery: ${found.length} GitHub candidates for "${q}"`);
  return found.map(fromRepo);
}

async function gitlabCandidates(): Promise<Candidate[]> {
  const out: Candidate[] = [];
  for (let page = 1; page <= 5; page++) {
    const res = await fetch(`https://gitlab.com/api/v4/projects?search=wazuh&order_by=star_count&sort=desc&archived=false&per_page=100&page=${page}`, {
      headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30_000),
    }).catch(() => null);
    if (!res?.ok) { log(`gitlab: search page ${page} returned ${res?.status ?? "no answer"}`); break; }
    const items = (await res.json()) as GitLabProject[];
    out.push(...items.filter((p) => !p.forked_from_project && !p.archived && p.star_count >= MIN_STARS).map(fromGitLab));
    if (items.length < 100 || items.every((p) => p.star_count < MIN_STARS)) break;
    await sleep(1_000);
  }
  log(`discovery: ${out.length} GitLab candidates`);
  return out;
}

// ---------- step 4: articles ----------

type Article = { title: string; url: string; desc: string; date: string; official: boolean; body: () => Promise<string> };

// Security advisories and partnership news are not guides.
const NOT_A_GUIDE = /\b(cve-\d|vulnerabilit\w*|remote code execution|exploitation|partner\w*|webinar|award|announc\w*)\b/i;

async function wazuhBlogArticles(now = Date.now()): Promise<Article[]> {
  // Category 2 = Engineering: the technical posts of the Wazuh team.
  const raw = await text("https://wazuh.com/wp-json/wp/v2/posts?categories=2&per_page=20&_fields=link,date,title,excerpt", { "User-Agent": UA });
  let posts: any[] = [];
  try { posts = JSON.parse(raw || "[]"); } catch { log("articles: Wazuh blog answer is not JSON"); }
  if (!Array.isArray(posts)) return [];
  const out: Article[] = [];
  for (const p of posts) {
    const url = String(p?.link ?? "");
    if (!/^https:\/\/wazuh\.com\/blog\/[a-z0-9-]+\/$/.test(url)) continue;
    const date = String(p.date ?? "").slice(0, 10);
    if ((now - Date.parse(date)) / DAY > 45) continue;
    const title = safeTitle(String(p.title?.rendered ?? ""));
    const desc = cleanDescription(stripTags(String(p.excerpt?.rendered ?? "")).replace(/\[\.\.\.\]|\.\.\.$/g, "").trim());
    if (!title || !desc || NOT_A_GUIDE.test(title)) continue;
    out.push({ title, url, desc, date, official: true, body: async () => stripTags(await text(url)) });
  }
  return out;
}

async function devtoArticles(now = Date.now()): Promise<Article[]> {
  const raw = await text("https://dev.to/api/articles?tag=wazuh&per_page=100", { "User-Agent": UA });
  let arts: any[] = [];
  try { arts = JSON.parse(raw || "[]"); } catch { log("articles: dev.to answer is not JSON"); }
  if (!Array.isArray(arts)) return [];
  const out: Article[] = [];
  for (const a of arts) {
    const url = String(a?.url ?? "");
    if (!/^https:\/\/dev\.to\/[A-Za-z0-9_-]+\/[a-z0-9-]+$/.test(url) || !Number.isInteger(a.id)) continue;
    const date = String(a.published_at ?? "").slice(0, 10);
    // Reactions and reading time keep out short notes and announcements.
    if ((now - Date.parse(date)) / DAY > MAX_AGE_DAYS || (a.positive_reactions_count ?? 0) < 10 || (a.reading_time_minutes ?? 0) < 4) continue;
    const title = safeTitle(String(a.title ?? ""));
    const desc = cleanDescription(String(a.description ?? ""));
    if (!title || !desc || !/wazuh/i.test(title) || NOT_A_GUIDE.test(title)) continue;
    out.push({ title, url, desc, date, official: false, body: async () => {
      try { return String(JSON.parse(await text(`https://dev.to/api/articles/${a.id}`, { "User-Agent": UA })).body_markdown ?? ""); } catch { return ""; }
    } });
  }
  return out;
}

// Wazuh blog posts state what they show in the introduction ("In this blog post, we demonstrate
// how ..."). That sentence describes the post; the excerpt usually only introduces the topic.
function articleSummary(body: string): string | null {
  const t = body.replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1");
  const m = t.match(/\bIn this (?:blog )?post, we (?:demonstrate|show|explain|explore|describe|walk through)(?: you)? (how (?:[^.]|\.(?=\w)){20,240}\.)(?=\s|$)/i);
  return m ? cleanDescription(`Shows ${m[1]}`) : null;
}

function articleHeading(a: { title: string; desc: string }): string {
  return ARTICLE_ROUTES.find((x) => x.re.test(`${a.title} ${a.desc}`))!.heading;
}

// New articles, newest first, the official blog before community posts.
function pickArticles(arts: Article[], listedText: string, excluded: Set<string>): Article[] {
  const norm = (u: string) => u.toLowerCase().replace(/\/$/, "");
  return arts
    .filter((a) => !listedText.includes(norm(a.url)) && !excluded.has(norm(a.url)) && !excluded.has(a.url.toLowerCase()))
    .sort((a, b) => Number(b.official) - Number(a.official) || b.date.localeCompare(a.date) || a.url.localeCompare(b.url))
    .slice(0, MAX_ARTICLES);
}

// ---------- non-GitHub link health (report only) ----------

// Links outside github.com and the ambassador block. A 404 or 410 is reported as dead;
// 401, 403, 429 and 5xx are anti-bot or transient answers and are not reported.
function externalLinks(md: string): string[] {
  const b = md.indexOf(AMB_BEGIN), e = md.indexOf(AMB_END);
  const body = b >= 0 && e > b ? md.slice(0, b) + md.slice(e) : md;
  const urls = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]).filter((u) => !/^https:\/\/(github\.com\/|awesome\.re)/.test(u));
  return [...new Set(urls)].sort();
}

function classifyLink(url: string, status: number, finalUrl: string): "dead" | "moved" | null {
  if (status === 404 || status === 410) return "dead";
  if (status >= 200 && status < 300 && finalUrl) {
    const a = new URL(url), f = new URL(finalUrl);
    const strip = (h: string) => h.replace(/^www\./, "");
    if (strip(a.hostname) !== strip(f.hostname)) return "moved";
  }
  return null;
}

async function checkExternal(urls: string[]) {
  const dead: string[] = [], moved: string[] = [];
  const queue = [...urls];
  const worker = async () => {
    for (let u = queue.shift(); u; u = queue.shift()) {
      let res = await fetch(u, { method: "HEAD", redirect: "follow", headers: BROWSER_UA, signal: AbortSignal.timeout(20_000) }).catch(() => null);
      if (res && res.status >= 400) res = await fetch(u, { redirect: "follow", headers: BROWSER_UA, signal: AbortSignal.timeout(20_000) }).catch(() => null);
      if (!res) { log(`links: ${u} did not answer`); continue; }
      const verdict = classifyLink(u, res.status, res.url);
      if (verdict === "dead") dead.push(u);
      if (verdict === "moved") moved.push(`${u} -> ${res.url}`);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  return { dead: dead.sort(), moved: moved.sort() };
}

// ---------- step 1: health of listed repositories ----------

async function checkListed(listed: string[]) {
  const seen = new Map<string, Repo>();
  // Batch repo: qualifiers, query string stays under the 256 character limit.
  let batch: string[] = [];
  const flush = async () => {
    if (!batch.length) return;
    for (const r of await search(batch.map((k) => `repo:${k}`).join(" "))) seen.set(repoKey(r.full_name), r);
    batch = [];
  };
  for (const k of listed) {
    if ([...batch, k].map((x) => `repo:${x}`).join(" ").length > 240) await flush();
    batch.push(k);
  }
  await flush();

  const archived: string[] = [];
  const gone: string[] = [];
  const renamed: [string, string][] = [];
  for (const k of listed) {
    const r = seen.get(k);
    if (r) { if (r.archived) archived.push(k); continue; }
    // Not returned by search: deleted, renamed, private, or a fork. Ask the web endpoint.
    const res = await fetch(`https://github.com/${k}`, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(20_000) }).catch(() => null);
    await sleep(1_000);
    if (!res) { log(`check: ${k} did not answer, left unchanged`); continue; }
    if (res.status === 404) { gone.push(k); continue; }
    if (!res.ok) { log(`check: ${k} returned ${res.status}, left unchanged`); continue; }
    const final = new URL(res.url).pathname.split("/").slice(1, 3).join("/");
    if (final && repoKey(final) !== k) renamed.push([k, final]);
    if (/This repository was archived by the owner/.test(await res.text())) archived.push(k);
  }
  return { archived, gone, renamed };
}

// ---------- step 5: Wazuh Ambassador blogs ----------

const AMB_BEGIN = "<!-- ambassadors:begin -->";
const AMB_END = "<!-- ambassadors:end -->";
// Social networks and video platforms are covered by the newsroom link, not listed as blogs.
// Ambassadors whose blogs are not featured in the newsroom, always listed.
// The key matches the newsroom grouping (host or medium:user), so a later
// newsroom entry for the same blog replaces the fixed line.
const EXTRA_AMBASSADORS = [
  { key: "wazuh.blog", name: "Adam Pielak", line: "- [Adam Pielak](https://wazuh.blog/en/about/) - Blog at wazuh.blog, in Polish and English." },
];

const NOT_A_BLOG =/(^|\.)(linkedin\.com|youtube\.com|youtu\.be|github\.com|asciinema\.org|aur\.archlinux\.org|twitter\.com|x\.com|facebook\.com|instagram\.com|security-insider\.de|faun\.pub|systemweakness\.com|infosecwriteups\.com)$/;

const PRIVATE_IP = /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1$|::$|f[cd]|fe[89ab]|::ffff:)/i;

async function isPublicHost(url: string): Promise<boolean> {
  let u: URL;
  try { u = new URL(url); } catch { return false; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  const addrs = await lookup(u.hostname, { all: true }).catch(() => []);
  return addrs.length > 0 && addrs.every((a) => !PRIVATE_IP.test(a.address));
}

// Scraped author name: plain text only, no markdown or HTML, bounded length.
const safeName = (s: string): string | null => {
  const n = s.replace(/[\[\]()<>`*|!~\\#_]/g, "").replace(NO_LINKS, "").replace(/\s+/g, " ").trim().slice(0, 60).trim();
  return n.length >= 2 ? n : null;
};
const MEDIUM_USER = /^[A-Za-z0-9._-]{1,50}$/;
const HOSTNAME = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

async function ambassadorBlogs(excluded: Set<string> = new Set()): Promise<string[] | null> {
  // CloudFront caches this page per Accept-Encoding for days, with the WordPress nonce
  // inside; a stale nonce makes admin-ajax return 403. A unique query string forces a miss.
  const first = await fetch(`https://wazuh.com/newsroom/source/ambassadors/?nocache=${Date.now()}`, { headers: BROWSER_UA });
  if (!first.ok) { log(`ambassadors: newsroom returned ${first.status}`); return null; }
  const html0 = await first.text();
  const nonce = html0.match(/"nonce":"([a-f0-9]+)"/)?.[1];
  const total = Number(html0.match(/data-total="(\d+)"/)?.[1] ?? 0);
  if (!nonce || !total) { log("ambassadors: nonce or total missing, layout changed"); return null; }
  const pages = [html0];
  for (let a = 1; a <= Math.ceil(total / 9) + 1; a++) {
    const body = new URLSearchParams({
      action: "ajax_load_more_posts", page: String(a), post_type: "news", order: "DESC", orderby: "date",
      posts_per_page: "9", nonce, category_name: "ambassadors", max_page: String(Math.ceil(total / 9)), offset: String(9 + (a - 1) * 9),
    });
    const res = await fetch("https://wazuh.com/wp-admin/admin-ajax.php", { method: "POST", headers: BROWSER_UA, body });
    const t = await res.text();
    if (!res.ok || !t.includes("post-card-link")) {
      if (!res.ok) log(`ambassadors: admin-ajax page ${a} returned ${res.status}`);
      break;
    }
    pages.push(t);
    await sleep(700);
  }
  type Post = { author: string; url: URL };
  const posts: Post[] = [];
  for (const p of pages)
    for (const card of p.split('<article class="post-card').slice(1)) {
      let href = card.match(/class="post-card-link" href="([^"]+)"/)?.[1];
      const author = safeName(card.match(/By ([^<]+?)\s*</)?.[1] ?? "");
      if (!href || !author) continue;
      if (!/^https?:/.test(href)) href = `https://${href}`;
      try { posts.push({ author, url: new URL(href) }); } catch { /* malformed link on the source page */ }
    }
  log(`ambassadors: ${posts.length} posts of ${total}`);
  if (posts.length < total * 0.8) { log("ambassadors: too few posts parsed, keeping the current list"); return null; }

  // One blog per home: Medium profile or own host. Name = most frequent author spelling.
  const blogs = new Map<string, { home: string; names: Map<string, number>; n: number }>();
  for (const { author, url } of posts) {
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (url.port || !HOSTNAME.test(host) || NOT_A_BLOG.test(host)) continue;
    let key: string, home: string;
    if (host === "medium.com") {
      const user = url.pathname.match(/^\/@([^/]+)/)?.[1];
      if (!user || !MEDIUM_USER.test(user)) continue;
      key = `medium:${user.toLowerCase()}`; home = `https://medium.com/@${user}`;
    } else if (host.endsWith(".medium.com")) {
      const user = host.replace(/\.medium\.com$/, "");
      if (!MEDIUM_USER.test(user)) continue;
      key = `medium:${user.toLowerCase()}`; home = `https://medium.com/@${user}`;
    } else {
      key = host; home = `https://${host}/`;
    }
    const b = blogs.get(key) ?? { home, names: new Map(), n: 0 };
    b.n++;
    const name = author.replace(/\s+/g, " ");
    b.names.set(name, (b.names.get(name) ?? 0) + 1);
    blogs.set(key, b);
  }
  const rows: { name: string; line: string }[] = [];
  for (const b of blogs.values()) {
    const name = [...b.names].sort((x, y) => y[1] - x[1] || y[0].length - x[0].length)[0][0];
    const where = b.home.startsWith("https://medium.com/") ? "Medium" : new URL(b.home).host.replace(/^www\./, "");
    // Blog URLs come from a third-party page, so they are never requested. A DNS
    // check (name exists, public address) drops dead domains without a connection.
    // A live domain with a dead blog (deleted Medium account) is dropped through data/excluded.txt.
    if (excluded.has(b.home.toLowerCase())) {
      log(`ambassadors: ${b.home} is excluded, skipped`);
      continue;
    }
    if (!(await isPublicHost(b.home))) {
      log(`ambassadors: ${b.home} has no public DNS record, skipped`);
      continue;
    }
    const count = b.n === 1 ? "1 article" : `${b.n} articles`;
    rows.push({ name, line: `- [${name}](${b.home}) - ${where === "Medium" ? "Medium profile" : `Blog at ${where}`}, ${count} featured in the Wazuh Ambassadors newsroom.` });
  }
  for (const a of EXTRA_AMBASSADORS)
    if (!blogs.has(a.key)) rows.push({ name: a.name, line: a.line });
  rows.sort((x, y) => x.name.localeCompare(y.name, "en"));
  return rows.map((r) => r.line);
}

// ---------- step 2: Wazuh releases ----------

async function releaseData(): Promise<Status | null> {
  const raw = await gh("/repos/wazuh/wazuh/releases?per_page=100").catch((e) => { log(`versions: ${e}`); return null; });
  if (!Array.isArray(raw)) return null;
  const releases = parseReleases(raw);
  if (!releases.some((r) => !r.pre)) { log("versions: no stable release in the answer, version steps skipped"); return null; }
  // The release notes index of /current/ says which version the default documentation covers.
  const html = await text("https://documentation.wazuh.com/current/release-notes/index.html");
  const docs = html ? docsVersion(html) : null;
  if (!docs) log("versions: documentation index unreadable, /current/ assumed to follow the newest stable release");
  return releaseStatus(releases, docs);
}

// ---------- main ----------

async function main() {
  const { values: args } = parseArgs({
    options: { "dry-run": { type: "boolean", default: false }, "repo-dir": { type: "string", default: "." } },
  });
  const DIR = args["repo-dir"]!;
  const README = `${DIR}/README.md`;
  const ARCHIVED = `${DIR}/ARCHIVED.md`;
  const EXCLUDED = `${DIR}/data/excluded.txt`;
  const VERSIONS = `${DIR}/data/versions.json`;
  const day = new Date().toISOString().slice(0, 10);

  const md0 = await Bun.file(README).text();
  const excluded = new Set(
    (await Bun.file(EXCLUDED).text().catch(() => ""))
      .split("\n").map((l) => l.replace(/#.*/, "").trim().toLowerCase()).filter(Boolean),
  );
  const records0 = await Bun.file(VERSIONS).text().catch(() => "{}");
  let records: Records = JSON.parse(records0);
  const listed = listedRepos(md0);
  let lines = md0.split("\n");
  const summary = {
    added: [] as string[], archived: [] as string[], removed: [] as string[], renamed: [] as string[], ambassadors: 0,
    versions: null as null | { releases: string[]; docs: string | null; sections_added: string[]; pins_moved: string[]; pages: Record<string, number> },
    // Report only, for review by hand: nothing below changes README.md.
    guard: null as string | null, dead_links: [] as string[], moved_links: [] as string[], near_misses: [] as string[],
    skipped: {} as Record<string, number>,
  };

  // Step 1 first, so a rename is not rediscovered as a new repository.
  const health = await checkListed([...listed]);
  for (const [from, to] of health.renamed) {
    lines = applyRename(lines, from, to);
    moveRecord(records, `https://github.com/${from}`, `https://github.com/${to}`);
    listed.add(repoKey(to));
    summary.renamed.push(`${from} -> ${to}`);
  }
  const moved: { line: string; why: string }[] = [];
  const toMove = health.archived.length + health.gone.length;
  if (toMove > MAX_REMOVE) {
    summary.guard = `${toMove} repositories reported archived or deleted (limit ${MAX_REMOVE}), nothing moved: ${[...health.archived, ...health.gone].join(", ")}`;
    log(`guard: ${summary.guard}`);
  }
  for (const [keys, why] of (toMove > MAX_REMOVE ? [] : [[health.archived, "archived"], [health.gone, "removed"]]) as [string[], string][]) {
    for (const k of keys) {
      const re = new RegExp(`\\]\\(https://github\\.com/${esc(k)}/?\\)`, "i");
      const idx = lines.findIndex((l) => /^- /.test(l) && re.test(l));
      if (idx < 0) continue; // repo only referenced deeper (issue, file), keep it
      moved.push({ line: lines[idx], why });
      lines.splice(idx, 1);
      (why === "archived" ? summary.archived : summary.removed).push(k);
    }
  }

  // Step 2: release status. Without it the version steps are skipped and the tags stay as they are.
  const status = await releaseData();
  if (status) {
    const v = { releases: [] as string[], docs: status.docs ? `${status.docs.major}.${status.docs.minor}` : null, sections_added: [] as string[], pins_moved: [] as string[], pages: {} };
    for (const s of status.majors) v.releases.push(`${s.major}.x: ${s.ga ? `stable ${s.ga.tag}` : "no stable release"}${s.pre ? `, pre-release ${s.pre.tag}` : ""}`);
    const ens = ensureMajorSections(lines, status);
    lines = ens.lines;
    v.sections_added = ens.added.map((m) => `Wazuh ${m}.x`);
    for (const s of status.majors) {
      const ok = new Set<string>();
      for (const u of releaseBlockUrls(s)) if (await exists(u)) ok.add(u);
      const next = replaceBlock(lines, `release-${s.major}.x`, ["", ...releaseBlock(s, status, (u) => ok.has(u)), ""]);
      if (next) lines = next;
    }
    const ranges = managedRanges(lines);
    for (let i = 0; i < lines.length; i++) {
      if (ranges.some(([a, b]) => i > a && i < b)) continue;
      for (const { from, to } of pinMoves(lines[i], status)) {
        if (!(await exists(to))) { log(`versions: ${to} not published yet, ${from} kept`); continue; }
        const url = lines[i].match(ENTRY)?.[3];
        lines[i] = lines[i].split(from).join(to);
        if (url) moveRecord(records, url, url.split(from).join(to));
        v.pins_moved.push(`${from} -> ${to}`);
      }
    }
    summary.versions = v;
  }

  // Step 3: projects.
  const listedText = lines.join("\n").toLowerCase();
  const gl = await gitlabCandidates().catch((e) => { log(`gitlab: ${e}`); return [] as Candidate[]; });
  const scored = await scoreAll([...(await githubCandidates()), ...gl], listed, listedText, excluded);
  summary.skipped = scored.skipped;
  summary.near_misses = scored.near.slice(0, 20);
  // Same input, same order: score, stars, name.
  scored.picked.sort((a, b) => b.score - a.score || b.c.stars - a.c.stars || a.c.name.localeCompare(b.c.name, "en"));
  for (const p of scored.picked.slice(0, MAX_ADD)) {
    const at = insertionLine(lines, p.heading);
    if (at < 0) { log(`discovery: heading "${p.heading}" not found, ${p.c.name} skipped`); continue; }
    lines.splice(at + 1, 0, entry(p.c, p.desc));
    records[p.c.url] = versionRecord(p.versions, "README", day);
    summary.added.push(`${p.c.url} -> ${p.heading.replace(/^#+ /, "")} (score ${p.score}: ${p.why.join(", ")})`);
  }
  log(`discovery: ${scored.picked.length} passed the score, skipped ${JSON.stringify(scored.skipped)}`);

  // Step 4: articles.
  const arts = [
    ...(await wazuhBlogArticles().catch((e) => { log(`articles: ${e}`); return [] as Article[]; })),
    ...(await devtoArticles().catch((e) => { log(`articles: ${e}`); return [] as Article[]; })),
  ];
  for (const a of pickArticles(arts, lines.join("\n").toLowerCase(), excluded)) {
    const heading = articleHeading(a);
    const at = insertionLine(lines, heading);
    if (at < 0) continue;
    const body = await a.body();
    lines.splice(at + 1, 0, `- ${a.official ? "🟢" : "🟡"} [${a.title}](${a.url}) - ${articleSummary(body) ?? a.desc}`);
    records[a.url] = versionRecord(wazuhVersions(`${a.title}\n${body}`), "Article text", day);
    summary.added.push(`${a.url} -> ${heading.replace(/^#+ /, "")} (article, ${a.date})`);
  }

  const links = await checkExternal(externalLinks(md0)).catch((e) => { log(`links: ${e}`); return { dead: [], moved: [] }; });
  summary.dead_links = links.dead;
  summary.moved_links = links.moved;

  // Step 5: ambassadors.
  let md = lines.join("\n");
  const amb = await ambassadorBlogs(excluded).catch((e) => { log(`ambassadors: ${e}`); return null; });
  const b = md.indexOf(AMB_BEGIN), e = md.indexOf(AMB_END);
  if (amb && b >= 0 && e > b) {
    md = `${md.slice(0, b + AMB_BEGIN.length)}\n${amb.join("\n")}\n${md.slice(e)}`;
    summary.ambassadors = amb.length;
  }

  // Step 6: version tags, status paragraph and pages.
  lines = md.split("\n");
  records = syncRecords(lines, records);
  let pages: Record<string, string> | null = null;
  if (status) {
    lines = syncTags(lines, records, status);
    const vp = versionPages(lines.join("\n"), records, status);
    lines = replaceBlock(lines, "versions", ["", ...statusBlock(status, vp.counts), ""]) ?? lines;
    pages = vp.files;
    summary.versions!.pages = vp.counts;
  }
  md = lines.join("\n");

  if (args["dry-run"]) { console.log(JSON.stringify(summary, null, 2)); return; }
  if (moved.length) {
    let arch = await Bun.file(ARCHIVED).text().catch(() => "");
    if (!arch) arch = "# Archived Entries\n\nRepositories removed from the main list because they were archived by their owners or no longer exist. Kept for reference.\n";
    arch = arch.trimEnd() + "\n" + moved.map((m) => `${m.line} (${m.why} ${day})`).join("\n") + "\n";
    await Bun.write(ARCHIVED, arch);
  }
  if (md !== md0) await Bun.write(README, md);
  const recText = JSON.stringify(records, null, 2) + "\n";
  if (recText !== records0) await Bun.write(VERSIONS, recText);
  if (pages) {
    await mkdir(`${DIR}/${PAGE_DIR}`, { recursive: true });
    for (const [path, body] of Object.entries(pages))
      if ((await Bun.file(`${DIR}/${path}`).text().catch(() => "")) !== body) await Bun.write(`${DIR}/${path}`, body);
    // A version that no longer has entries loses its page.
    for (const f of await readdir(`${DIR}/${PAGE_DIR}`))
      if (/^(wazuh-\d+\.x|version-independent|unverified)\.md$/.test(f) && !pages[`${PAGE_DIR}/${f}`]) await unlink(`${DIR}/${PAGE_DIR}/${f}`);
  }
  console.log(JSON.stringify(summary, null, 2));
}

export {
  EXTRA_AMBASSADORS, safeName, isPublicHost, isOffensive, cleanDescription, route, insertionLine, listedRepos, wazuhVersions, entry,
  externalLinks, classifyLink, applyRename, moveRecord, baseScore, readmeScore, foreignShare, hardSkip, fromRepo, fromGitLab, decodeEntities,
  safeTitle, stripTags, articleHeading, articleSummary, pickArticles, versionRecord, QUALITY_MIN,
};

if (import.meta.main) await main();
