// Wazuh release status, version tags on entries and the per-version pages.
// Pure functions only: fetching is done by update.ts, so everything here is unit tested.

export type Release = { tag: string; major: number; minor: number; patch: number; pre: boolean; rank: number; n: number; date: string; url: string };
export type MajorStatus = { major: number; ga?: Release; pre?: Release };
export type Status = { majors: MajorStatus[]; docs: { major: number; minor: number } | null };
export type VersionRecord = { versions?: string[]; scope?: "current" | "independent" | "unverified"; evidence: string };
export type Records = Record<string, VersionRecord>;

export const MIN_MAJOR = 4; // 3.x is end of life: entries keep their tag, no release tracking
export const PAGE_DIR = "versions";
const PRE_RANK: Record<string, number> = { alpha: 1, beta: 2, rc: 3 };
const SEMVER = /^v(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)(\d*))?$/i;

// GitHub release objects (untrusted) to typed releases. Tags that are not plain versions are dropped.
export function parseReleases(raw: any[]): Release[] {
  const out: Release[] = [];
  for (const r of raw) {
    if (!r || r.draft || typeof r.tag_name !== "string") continue;
    const m = r.tag_name.match(SEMVER);
    if (!m) continue;
    const pre = Boolean(r.prerelease) || Boolean(m[4]);
    out.push({
      tag: r.tag_name, major: +m[1], minor: +m[2], patch: +m[3], pre,
      rank: m[4] ? PRE_RANK[m[4].toLowerCase()] : 9, n: m[5] ? +m[5] : 0,
      date: String(r.published_at ?? "").slice(0, 10),
      url: `https://github.com/wazuh/wazuh/releases/tag/${r.tag_name}`,
    });
  }
  return out;
}

const cmp = (a: Release, b: Release) => a.major - b.major || a.minor - b.minor || a.patch - b.patch || a.rank - b.rank || a.n - b.n;

// Newest stable and newest pre-release (only when newer than the stable one) per major.
export function releaseStatus(releases: Release[], docs: Status["docs"] = null): Status {
  const by = new Map<number, MajorStatus>();
  for (const r of releases) {
    if (r.major < MIN_MAJOR) continue;
    const s = by.get(r.major) ?? { major: r.major };
    if (r.pre) { if (!s.pre || cmp(r, s.pre) > 0) s.pre = r; }
    else if (!s.ga || cmp(r, s.ga) > 0) s.ga = r;
    by.set(r.major, s);
  }
  for (const s of by.values()) if (s.pre && s.ga && cmp(s.pre, s.ga) < 0) delete s.pre;
  const majors = [...by.values()].sort((a, b) => a.major - b.major);
  // Without a readable docs index, /current/ follows the newest stable release.
  const newestGa = [...majors].reverse().find((s) => s.ga)?.ga;
  return { majors, docs: docs ?? (newestGa ? { major: newestGa.major, minor: newestGa.minor } : null) };
}

// Highest release notes page linked from the release notes index = version the docs cover.
export function docsVersion(html: string): Status["docs"] {
  let best: [number, number, number] | null = null;
  for (const m of html.matchAll(/\brelease-(\d+)-(\d+)-(\d+)\.html/g)) {
    const v: [number, number, number] = [+m[1], +m[2], +m[3]];
    if (!best || v[0] - best[0] > 0 || (v[0] === best[0] && (v[1] - best[1] > 0 || (v[1] === best[1] && v[2] > best[2])))) best = v;
  }
  return best ? { major: best[0], minor: best[1] } : null;
}

const ver = (r: Release) => r.tag.replace(/^v/, "");

// "4.x" or "5.x pre-release": a major without a stable release is labeled pre-release.
export function tagLabel(major: string | number, status: Status): string {
  const n = Number(String(major).replace(/\.x$/, ""));
  const s = status.majors.find((x) => x.major === n);
  return s && !s.ga ? `${n}.x pre-release` : `${n}.x`;
}

export function recordTags(rec: VersionRecord | undefined, status: Status): string[] {
  if (!rec) return [];
  if (rec.scope === "current") return status.docs ? [tagLabel(status.docs.major, status)] : [];
  return (rec.versions ?? []).map((v) => tagLabel(v, status));
}

const TAGS_AT_END = /(?: `\d+\.x(?: pre-release)?`)+$/;
export const ENTRY = /^- (🟢|🟡) \[([^\]]+)\]\(([^)\s]+)\) - (.*)$/;

export function tagsOf(line: string): string[] {
  const m = line.match(TAGS_AT_END);
  return m ? [...m[0].matchAll(/`([^`]+)`/g)].map((x) => x[1]) : [];
}

export function withTags(line: string, tags: string[]): string {
  return line.replace(TAGS_AT_END, "") + tags.map((t) => ` \`${t}\``).join("");
}

// Ranges of lines generated from release data or by the ambassador refresh.
export function managedRanges(lines: string[]): [number, number][] {
  const out: [number, number][] = [];
  let start = -1;
  lines.forEach((l, i) => {
    if (/^<!-- [a-z0-9.-]+:begin -->$/.test(l.trim())) start = i;
    else if (/^<!-- [a-z0-9.-]+:end -->$/.test(l.trim()) && start >= 0) { out.push([start, i]); start = -1; }
  });
  return out;
}
const inRanges = (i: number, r: [number, number][]) => r.some(([a, b]) => i > a && i < b);

// Every hand-maintained entry gets a record: a tag typed in README by a contributor is kept
// as evidence, anything else starts unverified. Records of entries no longer listed are dropped.
export function syncRecords(lines: string[], records: Records): Records {
  const ranges = managedRanges(lines);
  const out: Records = {};
  lines.forEach((l, i) => {
    const m = l.match(ENTRY);
    if (!m || inRanges(i, ranges)) return;
    const url = m[3];
    if (records[url]) { out[url] = records[url]; return; }
    const tags = tagsOf(l).map((t) => t.replace(/ pre-release$/, ""));
    out[url] = tags.length ? { versions: [...new Set(tags)].sort(), evidence: "Tag set by hand in README" } : { scope: "unverified", evidence: "Not classified yet" };
  });
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b, "en")));
}

export function syncTags(lines: string[], records: Records, status: Status): string[] {
  const ranges = managedRanges(lines);
  return lines.map((l, i) => {
    const m = l.match(ENTRY);
    if (!m || inRanges(i, ranges)) return l;
    return withTags(l, recordTags(records[m[3]], status));
  });
}

// Links pinned to one release or documentation version, moved to the newest one of the same major.
// The caller checks that the new URL exists before using it.
const GH_PIN = /https:\/\/github\.com\/wazuh\/wazuh\/(tree|blob)\/(v(\d+)\.\d+\.\d+(?:-[a-z]+\d*)?)(\/[^)\s]*)?/g;
const DOCS_PIN = /https:\/\/documentation\.wazuh\.com\/(\d+)\.(\d+)\/((?!release-notes\/)[^)\s]*)/g;

export function newestOf(s: MajorStatus | undefined): Release | undefined {
  return s?.ga ?? s?.pre;
}

export function pinMoves(line: string, status: Status): { from: string; to: string }[] {
  const out: { from: string; to: string }[] = [];
  for (const m of line.matchAll(GH_PIN)) {
    const target = newestOf(status.majors.find((s) => s.major === +m[3]));
    if (target && target.tag !== m[2]) out.push({ from: m[0], to: `https://github.com/wazuh/wazuh/${m[1]}/${target.tag}${m[4] ?? ""}` });
  }
  for (const m of line.matchAll(DOCS_PIN)) {
    const ga = status.majors.find((s) => s.major === +m[1])?.ga;
    if (ga && ga.minor > +m[2]) out.push({ from: m[0], to: `https://documentation.wazuh.com/${ga.major}.${ga.minor}/${m[3]}` });
  }
  return out;
}

// Lines of the generated part of a "### Wazuh N.x" subsection. `exists` says which candidate
// documentation URLs answered 200, so unpublished documentation is left out.
export function releaseBlock(s: MajorStatus, status: Status, exists: (url: string) => boolean): string[] {
  const label = tagLabel(s.major, status);
  const out: string[] = [];
  if (s.ga) {
    out.push(`Latest stable ${s.major}.x release: ${ver(s.ga)} (${s.ga.date}).${s.pre ? ` Next version in pre-release: ${ver(s.pre)} (${s.pre.date}).` : ""}`, "");
    out.push(`- 🟢 [Wazuh ${ver(s.ga)}](${s.ga.url}) - Latest stable ${s.major}.x release, published ${s.ga.date}. \`${label}\``);
    const notes = `https://documentation.wazuh.com/${s.ga.major}.${s.ga.minor}/release-notes/release-${s.ga.major}-${s.ga.minor}-${s.ga.patch}.html`;
    if (exists(notes)) out.push(`- 🟢 [${ver(s.ga)} Release Notes](${notes}) - Fixes and changes in ${ver(s.ga)}. \`${label}\``);
    const docs = `https://documentation.wazuh.com/${s.ga.major}.${s.ga.minor}/index.html`;
    if (exists(docs)) out.push(`- 🟢 [Wazuh ${s.ga.major}.${s.ga.minor} Documentation](${docs}) - Documentation pinned to ${s.ga.major}.${s.ga.minor}, independent of what \`/current/\` points to. \`${label}\``);
  } else if (s.pre) {
    out.push(`No stable ${s.major}.x release yet. Latest pre-release: ${ver(s.pre)} (${s.pre.date}). Not for production.`, "");
  }
  if (s.pre) out.push(`- 🟢 [Wazuh ${ver(s.pre)}](${s.pre.url}) - Latest ${s.major}.x pre-release, published ${s.pre.date}. Not for production. \`${s.ga ? `${s.major}.x` : label}\``);
  return out;
}

// Candidate documentation URLs that releaseBlock may link, to be checked by the caller.
export function releaseBlockUrls(s: MajorStatus): string[] {
  if (!s.ga) return [];
  return [
    `https://documentation.wazuh.com/${s.ga.major}.${s.ga.minor}/release-notes/release-${s.ga.major}-${s.ga.minor}-${s.ga.patch}.html`,
    `https://documentation.wazuh.com/${s.ga.major}.${s.ga.minor}/index.html`,
  ];
}

export function replaceBlock(lines: string[], name: string, body: string[]): string[] | null {
  const b = lines.findIndex((l) => l.trim() === `<!-- ${name}:begin -->`);
  const e = lines.findIndex((l) => l.trim() === `<!-- ${name}:end -->`);
  if (b < 0 || e < b) return null;
  return [...lines.slice(0, b + 1), ...body, ...lines.slice(e)];
}

// A major seen in the releases without its own subsection gets one, after the last
// "### Wazuh N.x" subsection, plus a Contents line.
export function ensureMajorSections(lines: string[], status: Status): { lines: string[]; added: number[] } {
  const added: number[] = [];
  let out = [...lines];
  for (const s of status.majors) {
    const heading = `### Wazuh ${s.major}.x`;
    if (out.some((l) => l.trim() === heading)) continue;
    const subs = out.map((l, i) => [l, i] as const).filter(([l]) => /^### Wazuh \d+\.x$/.test(l.trim()));
    if (!subs.length) continue;
    const last = subs[subs.length - 1][1];
    let end = out.findIndex((l, i) => i > last && /^#{2,3} /.test(l));
    if (end < 0) end = out.length;
    out.splice(end, 0, heading, "", `<!-- release-${s.major}.x:begin -->`, `<!-- release-${s.major}.x:end -->`, "");
    const prevToc = out.map((l, i) => [l, i] as const).filter(([l]) => /^ {2}- \[Wazuh \d+\.x\]\(#wazuh-\d+x\)$/.test(l));
    if (prevToc.length) out.splice(prevToc[prevToc.length - 1][1] + 1, 0, `  - [Wazuh ${s.major}.x](#wazuh-${s.major}x)`);
    added.push(s.major);
  }
  return { lines: out, added };
}

// ---------- per-version pages ----------

type Item = { section: string; line: string; url: string };

function listItems(lines: string[]): { items: Item[]; ambassadors: number } {
  const items: Item[] = [];
  let h2 = "", h3 = "", inAmb = false, ambassadors = 0;
  for (const l of lines) {
    if (l.trim() === "<!-- ambassadors:begin -->") { inAmb = true; continue; }
    if (l.trim() === "<!-- ambassadors:end -->") { inAmb = false; continue; }
    if (inAmb) { if (/^- \[/.test(l)) ambassadors++; continue; }
    if (l.startsWith("## ")) { h2 = l.slice(3).trim(); h3 = ""; }
    else if (l.startsWith("### ")) h3 = l.slice(4).trim();
    const m = l.match(ENTRY);
    if (m) items.push({ section: h3 ? `${h2} > ${h3}` : h2, line: l, url: m[3] });
  }
  return { items, ambassadors };
}

export type PageKey = string; // "4.x", "5.x", "3.x", "independent", "unverified"

export function classify(item: Item, records: Records, status: Status, ranges: boolean): PageKey[] {
  if (ranges) return tagsOf(item.line).map((t) => t.replace(/ pre-release$/, ""));
  const rec = records[item.url];
  if (!rec || rec.scope === "unverified") return ["unverified"];
  if (rec.scope === "independent") return ["independent"];
  return recordTags(rec, status).map((t) => t.replace(/ pre-release$/, ""));
}

// Evidence text is our own or derived from untrusted pages: markup characters are removed.
const plain = (s: string) => s.replace(/[<>`|*~\[\]]/g, "").replace(/\s+/g, " ").trim();

export function versionPages(md: string, records: Records, status: Status): { files: Record<string, string>; counts: Record<PageKey, number> } {
  const lines = md.split("\n");
  const ranges = managedRanges(lines);
  const { items, ambassadors } = listItems(lines);
  const lineIndex = new Map(lines.map((l, i) => [l, i]));
  const groups = new Map<PageKey, Item[]>();
  for (const it of items) {
    const generated = inRanges(lineIndex.get(it.line) ?? -1, ranges);
    for (const k of classify(it, records, status, generated)) groups.set(k, [...(groups.get(k) ?? []), it]);
  }
  const majorKeys = [...groups.keys()].filter((k) => /^\d+\.x$/.test(k)).sort((a, b) => parseInt(b) - parseInt(a));
  const files: Record<string, string> = {};
  const counts: Record<PageKey, number> = {};
  const head = (title: string, intro: string) => [`# ${title}`, "", intro, "", "Generated by `scripts/update.ts` from `README.md` and `data/versions.json`. Change those files, not this page.", ""];
  const body = (list: Item[], evidence: boolean) => {
    const out: string[] = [];
    let last = "";
    for (const it of list) {
      if (it.section !== last) { out.push(`## ${it.section}`, ""); last = it.section; }
      const rec = records[it.url];
      out.push(evidence && rec ? `${it.line} Evidence: ${plain(rec.evidence)}.`.replace(/\.\.$/, ".") : it.line);
      const next = list[list.indexOf(it) + 1];
      if (!next || next.section !== it.section) out.push("");
    }
    return out;
  };
  for (const k of majorKeys) {
    const n = parseInt(k);
    const s = status.majors.find((x) => x.major === n);
    const state = !s ? `Wazuh ${k} is no longer tracked; entries are kept for reference.`
      : s.ga ? `Latest stable release: ${ver(s.ga)} (${s.ga.date}).${s.pre ? ` Latest pre-release: ${ver(s.pre)} (${s.pre.date}).` : ""}`
      : `No stable release yet. Latest pre-release: ${ver(s.pre!)} (${s.pre!.date}). Not for production.`;
    const docs = status.docs && status.docs.major === n ? ` Links to \`/current/\` documentation cover ${status.docs.major}.${status.docs.minor}.` : "";
    const list = groups.get(k)!;
    counts[k] = list.length;
    files[`${PAGE_DIR}/wazuh-${k}.md`] = [...head(`Wazuh ${tagLabel(n, status).replace(/ pre-release$/, " (pre-release)")}`, `Entries of [awesome-wazuh](../README.md) that name, are tested with or are pinned to Wazuh ${k}. ${state}${docs} A version named in a project's README or files is evidence that the author worked with it, not a compatibility guarantee.`), ...body(list, true)].join("\n").trimEnd() + "\n";
  }
  const ind = groups.get("independent") ?? [];
  counts.independent = ind.length + ambassadors;
  files[`${PAGE_DIR}/version-independent.md`] = [...head("Version-Independent Resources", `Entries of [awesome-wazuh](../README.md) that are not tied to one Wazuh release: community channels, program pages, blog and video indexes, managed services. The ${ambassadors} personal blogs under [Ambassador Blogs](../README.md#ambassador-blogs) belong here as well.`), ...body(ind, true)].join("\n").trimEnd() + "\n";
  const unv = groups.get("unverified") ?? [];
  counts.unverified = unv.length;
  files[`${PAGE_DIR}/unverified.md`] = [...head("Version Not Verified", `Entries of [awesome-wazuh](../README.md) whose README, version files or page text name no Wazuh version, or that could not be read. They may work with any release; check before use. A pull request with evidence (a tested version in the README, an image tag, a package version) moves an entry to its version page.`), ...body(unv, true)].join("\n").trimEnd() + "\n";
  return { files, counts };
}

// Paragraph at the top of "## Wazuh Versions".
export function statusBlock(status: Status, counts: Record<PageKey, number>): string[] {
  const parts = [...status.majors].reverse().map((s) =>
    s.ga ? `${s.major}.x: latest stable release ${ver(s.ga)} (${s.ga.date})${s.pre ? `, pre-release ${ver(s.pre)}` : ""}` : `${s.major}.x: pre-release only, latest ${ver(s.pre!)} (${s.pre!.date})`);
  const docs = status.docs ? ` Links to \`/current/\` documentation cover ${status.docs.major}.${status.docs.minor} and carry its tag.` : "";
  const pages = Object.keys(counts).filter((k) => /^\d+\.x$/.test(k)).sort((a, b) => parseInt(b) - parseInt(a))
    .map((k) => `[Wazuh ${k}](${PAGE_DIR}/wazuh-${k}.md) (${counts[k]})`);
  pages.push(`[version-independent](${PAGE_DIR}/version-independent.md) (${counts.independent})`, `[not verified](${PAGE_DIR}/unverified.md) (${counts.unverified})`);
  return [
    `Release status from the [wazuh/wazuh releases](https://github.com/wazuh/wazuh/releases), checked daily: ${parts.join("; ")}.${docs}`,
    "",
    `The whole list split by version, with the evidence for each entry: ${pages.join(", ")}.`,
  ];
}
