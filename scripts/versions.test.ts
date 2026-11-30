import { describe, expect, test } from "bun:test";
import {
  parseReleases, releaseStatus, docsVersion, tagLabel, syncTags, syncRecords, pinMoves, releaseBlock, replaceBlock,
  ensureMajorSections, versionPages, statusBlock, tagsOf, withTags, type Records,
} from "./versions";

const rel = (tag_name: string, published_at: string, prerelease = false) => ({ tag_name, published_at: `${published_at}T10:00:00Z`, prerelease, draft: false });

// Release list as GitHub returned it on 2026-11-30 (subset).
const NOW = [
  rel("v4.14.11", "2026-11-25"), rel("v4.14.10", "2026-10-20"), rel("v5.0.0-rc2", "2026-10-30", true),
  rel("v5.0.0-rc1", "2026-10-01", true), rel("v5.0.0-beta3", "2026-09-01", true), rel("v4.10.5", "2026-01-10"),
  rel("v3.13.6", "2022-01-01"), { tag_name: "nightly", prerelease: true }, { tag_name: "v4.15.0", draft: true },
];
// The same list after a 5.0.0 general availability release.
const GA = [rel("v5.0.0", "2027-01-15"), ...NOW];

describe("release status", () => {
  test("parses version tags only and orders pre-releases", () => {
    const r = parseReleases(NOW);
    expect(r.map((x) => x.tag)).toEqual(["v4.14.11", "v4.14.10", "v5.0.0-rc2", "v5.0.0-rc1", "v5.0.0-beta3", "v4.10.5", "v3.13.6"]);
    expect(r.find((x) => x.tag === "v5.0.0-rc2")!.pre).toBe(true);
  });
  test("5.x without a stable release is pre-release, 3.x is not tracked", () => {
    const s = releaseStatus(parseReleases(NOW));
    expect(s.majors.map((m) => [m.major, m.ga?.tag, m.pre?.tag])).toEqual([[4, "v4.14.11", undefined], [5, undefined, "v5.0.0-rc2"]]);
    expect(s.docs).toEqual({ major: 4, minor: 14 });
    expect(tagLabel("5.x", s)).toBe("5.x pre-release");
    expect(tagLabel("4.x", s)).toBe("4.x");
    expect(tagLabel("3.x", s)).toBe("3.x");
  });
  test("at general availability the pre-release label disappears and older release candidates are dropped", () => {
    const s = releaseStatus(parseReleases(GA));
    expect(s.majors.find((m) => m.major === 5)).toMatchObject({ ga: { tag: "v5.0.0" } });
    expect(s.majors.find((m) => m.major === 5)!.pre).toBeUndefined();
    expect(tagLabel("5.x", s)).toBe("5.x");
    // Newest stable release decides /current/ when the documentation index is unreadable.
    expect(s.docs).toEqual({ major: 5, minor: 0 });
  });
  test("the documentation index decides what /current/ covers", () => {
    const html = '<a href="release-4-14-11.html"></a><a href="release-notes/release-4-14-11.html"></a><a href="release-notes/release-4-9-2.html"></a><a href="release-notes/release-4-14-2.html"></a>';
    expect(docsVersion(html)).toEqual({ major: 4, minor: 14 });
    expect(docsVersion("nothing")).toBeNull();
    expect(releaseStatus(parseReleases(GA), docsVersion(html)).docs).toEqual({ major: 4, minor: 14 });
  });
});

describe("tags", () => {
  const records: Records = {
    "https://a.example/cur": { scope: "current", evidence: "e" },
    "https://a.example/five": { versions: ["4.x", "5.x"], evidence: "e" },
    "https://a.example/ind": { scope: "independent", evidence: "e" },
    "https://a.example/unv": { scope: "unverified", evidence: "e" },
  };
  const lines = [
    "- 🟢 [Cur](https://a.example/cur) - Current docs. `4.x`",
    "- 🟡 [Five](https://a.example/five) - Both. `4.x` `5.x pre-release`",
    "- 🟡 [Ind](https://a.example/ind) - Community. `4.x`",
    "- 🟡 [Unv](https://a.example/unv) - Unknown.",
    "<!-- release-4.x:begin -->",
    "- 🟢 [Gen](https://a.example/gen) - Generated. `4.x`",
    "<!-- release-4.x:end -->",
  ];
  test("tags follow records and the release status, generated lines are left alone", () => {
    const s = releaseStatus(parseReleases(NOW));
    expect(syncTags(lines, records, s)).toEqual([
      "- 🟢 [Cur](https://a.example/cur) - Current docs. `4.x`",
      "- 🟡 [Five](https://a.example/five) - Both. `4.x` `5.x pre-release`",
      "- 🟡 [Ind](https://a.example/ind) - Community.",
      "- 🟡 [Unv](https://a.example/unv) - Unknown.",
      ...lines.slice(4),
    ]);
  });
  test("at 5.0 GA with 5.0 documentation the same records give new tags without editing the list", () => {
    const s = releaseStatus(parseReleases(GA), { major: 5, minor: 0 });
    const out = syncTags(lines, records, s);
    expect(out[0]).toBe("- 🟢 [Cur](https://a.example/cur) - Current docs. `5.x`");
    expect(out[1]).toBe("- 🟡 [Five](https://a.example/five) - Both. `4.x` `5.x`");
  });
  test("tag helpers", () => {
    expect(tagsOf("- x `a` - y `4.x` `5.x pre-release`")).toEqual(["4.x", "5.x pre-release"]);
    expect(withTags("- x - y. `4.x`", ["3.x"])).toBe("- x - y. `3.x`");
  });
  test("records: kept, inferred from a hand-set tag, or unverified; removed entries are dropped", () => {
    const out = syncRecords([
      "- 🟡 [Five](https://a.example/five) - Both.",
      "- 🟡 [New](https://a.example/new) - Tagged by a contributor. `5.x pre-release`",
      "- 🟡 [Bare](https://a.example/bare) - No tag.",
      ...lines.slice(4),
    ], records);
    expect(out).toEqual({
      "https://a.example/bare": { scope: "unverified", evidence: "Not classified yet" },
      "https://a.example/five": records["https://a.example/five"],
      "https://a.example/new": { versions: ["5.x"], evidence: "Tag set by hand in README" },
    });
  });
});

describe("pinned links", () => {
  test("release and documentation pins move to the newest release of the same major", () => {
    const s = releaseStatus(parseReleases(GA));
    expect(pinMoves("- [m](https://github.com/wazuh/wazuh/blob/v5.0.0-rc2/tools/migration/m.py) - M.", s))
      .toEqual([{ from: "https://github.com/wazuh/wazuh/blob/v5.0.0-rc2/tools/migration/m.py", to: "https://github.com/wazuh/wazuh/blob/v5.0.0/tools/migration/m.py" }]);
    expect(pinMoves("- [u](https://documentation.wazuh.com/4.13/upgrade-guide/index.html) - U.", s))
      .toEqual([{ from: "https://documentation.wazuh.com/4.13/upgrade-guide/index.html", to: "https://documentation.wazuh.com/4.14/upgrade-guide/index.html" }]);
  });
  test("current pins, release notes and other majors stay", () => {
    const s = releaseStatus(parseReleases(NOW));
    expect(pinMoves("[a](https://github.com/wazuh/wazuh/blob/v4.14.11/x) [b](https://documentation.wazuh.com/4.14/x.html)", s)).toEqual([]);
    expect(pinMoves("[r](https://documentation.wazuh.com/4.13/release-notes/release-4-13-0.html)", s)).toEqual([]);
    expect(pinMoves("[o](https://github.com/wazuh/wazuh/tree/v3.13.6/x)", s)).toEqual([]);
  });
});

describe("generated sections", () => {
  const all = () => true;
  test("release block before and after 5.0 GA", () => {
    const pre = releaseStatus(parseReleases(NOW));
    expect(releaseBlock(pre.majors[1], pre, all)).toEqual([
      "No stable 5.x release yet. Latest pre-release: 5.0.0-rc2 (2026-10-30). Not for production.",
      "",
      "- 🟢 [Wazuh 5.0.0-rc2](https://github.com/wazuh/wazuh/releases/tag/v5.0.0-rc2) - Latest 5.x pre-release, published 2026-10-30. Not for production. `5.x pre-release`",
    ]);
    const ga = releaseStatus(parseReleases(GA));
    const out = releaseBlock(ga.majors[1], ga, (u) => u.includes("release-notes"));
    expect(out[0]).toBe("Latest stable 5.x release: 5.0.0 (2027-01-15).");
    expect(out.slice(2)).toEqual([
      "- 🟢 [Wazuh 5.0.0](https://github.com/wazuh/wazuh/releases/tag/v5.0.0) - Latest stable 5.x release, published 2027-01-15. `5.x`",
      "- 🟢 [5.0.0 Release Notes](https://documentation.wazuh.com/5.0/release-notes/release-5-0-0.html) - Fixes and changes in 5.0.0. `5.x`",
    ]);
  });
  test("blocks are replaced between their markers only", () => {
    expect(replaceBlock(["a", "<!-- x:begin -->", "old", "<!-- x:end -->", "b"], "x", ["new"])).toEqual(["a", "<!-- x:begin -->", "new", "<!-- x:end -->", "b"]);
    expect(replaceBlock(["a"], "x", ["new"])).toBeNull();
  });
  test("a new major gets its subsection and a Contents line", () => {
    const s = releaseStatus(parseReleases([rel("v6.0.0-beta1", "2028-01-01", true), ...GA]));
    const md = ["- [Wazuh Versions](#wazuh-versions)", "  - [Wazuh 4.x](#wazuh-4x)", "  - [Wazuh 5.x](#wazuh-5x)", "- [Next](#next)", "", "### Wazuh 4.x", "", "### Wazuh 5.x", "", "- x", "", "## Next"];
    const { lines, added } = ensureMajorSections(md, s);
    expect(added).toEqual([6]);
    expect(lines.slice(0, 5)).toEqual(["- [Wazuh Versions](#wazuh-versions)", "  - [Wazuh 4.x](#wazuh-4x)", "  - [Wazuh 5.x](#wazuh-5x)", "  - [Wazuh 6.x](#wazuh-6x)", "- [Next](#next)"]);
    expect(lines.slice(11)).toEqual(["", "### Wazuh 6.x", "", "<!-- release-6.x:begin -->", "<!-- release-6.x:end -->", "", "## Next"]);
    expect(ensureMajorSections(lines, s).added).toEqual([]);
  });
});

describe("version pages", () => {
  const md = [
    "## Docs", "",
    "- 🟢 [Cur](https://a.example/cur) - Current docs. `4.x`",
    "- 🟡 [Five](https://a.example/five) - Both. `4.x` `5.x pre-release`",
    "", "## Community", "", "### Rules", "",
    "- 🟡 [Ind](https://a.example/ind) - Community.",
    "- 🟡 [Unv](https://a.example/unv) - Unknown.",
    "- 🟡 [Old](https://a.example/old) - Old. `3.x`",
    "", "### Ambassador Blogs", "", "<!-- ambassadors:begin -->", "- [A](https://a.example/a) - Blog.", "<!-- ambassadors:end -->",
  ].join("\n");
  const records: Records = {
    "https://a.example/cur": { scope: "current", evidence: "Links /current/" },
    "https://a.example/five": { versions: ["4.x", "5.x"], evidence: "README names `4.14` and <5.0>" },
    "https://a.example/ind": { scope: "independent", evidence: "Community channel" },
    "https://a.example/unv": { scope: "unverified", evidence: "No version" },
    "https://a.example/old": { versions: ["3.x"], evidence: "Post for 3.13" },
  };
  test("every entry lands on the pages of its versions, with sanitized evidence", () => {
    const s = releaseStatus(parseReleases(NOW));
    const { files, counts } = versionPages(md, records, s);
    expect(Object.keys(files).sort()).toEqual(["versions/unverified.md", "versions/version-independent.md", "versions/wazuh-3.x.md", "versions/wazuh-4.x.md", "versions/wazuh-5.x.md"]);
    expect(counts).toEqual({ "5.x": 1, "4.x": 2, "3.x": 1, independent: 2, unverified: 1 });
    expect(files["versions/wazuh-5.x.md"]).toContain("# Wazuh 5.x (pre-release)");
    expect(files["versions/wazuh-5.x.md"]).toContain("Evidence: README names 4.14 and 5.0.");
    expect(files["versions/wazuh-4.x.md"]).toContain("## Docs\n\n- 🟢 [Cur]");
    expect(files["versions/wazuh-3.x.md"]).toContain("no longer tracked");
    const block = statusBlock(s, counts);
    expect(block[0]).toBe("Release status from the [wazuh/wazuh releases](https://github.com/wazuh/wazuh/releases), checked daily: 5.x: pre-release only, latest 5.0.0-rc2 (2026-10-30); 4.x: latest stable release 4.14.11 (2026-11-25). Links to `/current/` documentation cover 4.14 and carry its tag.");
    expect(block[2]).toContain("[Wazuh 5.x](versions/wazuh-5.x.md) (1), [Wazuh 4.x](versions/wazuh-4.x.md) (2), [Wazuh 3.x](versions/wazuh-3.x.md) (1)");
  });
  test("after 5.0 GA the 5.x page drops the pre-release title", () => {
    const s = releaseStatus(parseReleases(GA), { major: 5, minor: 0 });
    const { files, counts } = versionPages(md, records, s);
    expect(files["versions/wazuh-5.x.md"]).toContain("# Wazuh 5.x\n");
    expect(counts["5.x"]).toBe(2); // the /current/ documentation entry moves to 5.x
  });
});
