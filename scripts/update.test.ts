import { describe, expect, test } from "bun:test";
import {
  safeName, isPublicHost, isOffensive, cleanDescription, insertionLine, listedRepos, route as routeOf, wazuhVersions, entry, externalLinks, classifyLink,
  applyRename, moveRecord, baseScore, readmeScore, foreignShare, hardSkip, fromRepo, fromGitLab, decodeEntities, safeTitle, stripTags, articleHeading, articleSummary, pickArticles, versionRecord,
} from "./update";

const route = (r: { full_name: string; description: string | null; topics?: string[] }) => routeOf({ name: r.full_name, desc: r.description, topics: r.topics });

const repo = (full_name: string, description: string, topics: string[] = []) =>
  ({ full_name, description, topics, html_url: `https://github.com/${full_name}`, stargazers_count: 10, pushed_at: "", archived: false, fork: false, owner: { login: full_name.split("/")[0] } });

describe("cleanDescription", () => {
  test("normalizes case, emoji, dashes and final period", () => {
    expect(cleanDescription("🛡️ wazuh rules for fortigate \u2014 and more")).toBe("Wazuh rules for fortigate - and more.");
  });
  test("rejects empty, short and non-Latin text", () => {
    expect(cleanDescription(null)).toBeNull();
    expect(cleanDescription("wazuh")).toBeNull();
    expect(cleanDescription("基于Wazuh的安全监控平台部署脚本和配置")).toBeNull();
  });
  test("strips markdown and HTML control characters", () => {
    expect(cleanDescription("Use [this] <b>tool</b> with Wazuh")).toBe("Use this btool/b with Wazuh.");
  });
});

describe("route", () => {
  test("vendor decoders go to Vendor-Specific Rules", () => {
    expect(route(repo("a/wazuh-mikrotik-decoder", "Wazuh decoder for MikroTik RouterOS logs"))).toBe("### Vendor-Specific Rules");
  });
  test("generic rules go to Community Rules", () => {
    expect(route(repo("a/rules", "Custom Wazuh rules and decoders"))).toBe("### Community Rules");
  });
  test("labs win over the tools they use", () => {
    expect(route(repo("a/soc-home-lab", "SOC home lab with Wazuh, Docker and TheHive"))).toBe("### Labs");
  });
  test("MCP servers go to AI & MCP", () => {
    expect(route(repo("a/wazuh-mcp", "MCP server for the Wazuh API"))).toBe("### AI & MCP");
  });
  test("fallback is Utilities", () => {
    expect(route(repo("a/go-wazuh", "Go client for the Wazuh API"))).toBe("### Utilities");
  });
});

describe("README helpers", () => {
  const md = ["## A", "", "### Docker", "", "- [x](https://github.com/o/x) - X.", "- [y](https://github.com/o/Y.git) - Y.", "", "### Kubernetes", "", "Intro.", "", "## B"];
  test("insertion point is the last item of the section", () => {
    expect(insertionLine(md, "### Docker")).toBe(5);
  });
  test("empty section inserts after the intro paragraph", () => {
    expect(insertionLine(md, "### Kubernetes")).toBe(9);
  });
  test("missing heading returns -1", () => {
    expect(insertionLine(md, "### Nope")).toBe(-1);
  });
  test("listed repos are lowercased and ignore non-repo paths", () => {
    expect([...listedRepos(md.join("\n") + "\n[t](https://github.com/topics/wazuh)")]).toEqual(["o/x", "o/y"]);
  });
});

describe("discovery filters", () => {
  test("Portuguese and Spanish descriptions are rejected", () => {
    expect(cleanDescription("Projeto de SOC na nuvem com Wazuh para monitoramento de uma rede")).toBeNull();
    expect(cleanDescription("Inventario de equipos con Wazuh para la gestión de los activos")).toBeNull();
  });
  test("English description survives the language check", () => {
    expect(cleanDescription("Ansible role for the Wazuh agent")).toBe("Ansible role for the Wazuh agent.");
  });
  test("long descriptions are cut at a sentence boundary", () => {
    const d = cleanDescription("Wazuh decoders for MikroTik RouterOS logs. " + "Includes rules for firewall, DHCP and VPN events and dashboards for all of them ".repeat(3));
    expect(d).toBe("Wazuh decoders for MikroTik RouterOS logs.");
  });
  test("long single sentence is cut at a word with an ellipsis", () => {
    const d = cleanDescription("Wazuh " + "integration with many things ".repeat(10))!;
    expect(d.length).toBeLessThanOrEqual(164);
    expect(d.endsWith("...")).toBe(true);
  });
  test("offensive tooling is skipped unless it is detection content", () => {
    expect(isOffensive("Process injection loader that evades Wazuh")).toBe(true);
    expect(isOffensive("PoC exploit for CVE-2026-25769 RCE in Wazuh")).toBe(true);
    expect(isOffensive("Wazuh rules to detect process injection")).toBe(false);
    expect(isOffensive("Wazuh dashboard for agents")).toBe(false);
  });
});

describe("description edge cases", () => {
  test("version numbers do not split sentences", () => {
    const d = cleanDescription("A Python tool that parses EVTX files and converts them into JSON formatted logs mimicking Wazuh agent behavior in version 4.x. wazuhevtx is designed as a helper for wazuh-logtest tool.");
    expect(d).toBe("A Python tool that parses EVTX files and converts them into JSON formatted logs mimicking Wazuh agent behavior in version 4.x.");
  });
  test("a list of tags is rejected", () => {
    expect(cleanDescription("wazuh  azure  security-operations  siem  mistral  llm  hipaa  terraform  aks  mlops")).toBeNull();
    expect(cleanDescription("Enterprise SOC home lab, ELK Stack SIEM, Splunk, Wazuh XDR. Detection rules, threat hunting")).not.toBeNull();
  });
  test("vendor rules in a homelab go to Vendor-Specific Rules", () => {
    expect(route(repo("a/wazuh-mikrotik-decoder", "Wazuh decoders and detection rules for MikroTik RouterOS syslog output", ["homelab"]))).toBe("### Vendor-Specific Rules");
  });
  test("agent container goes to Docker", () => {
    expect(route(repo("a/wazuh-agent", "Wazuh Agent container"))).toBe("### Docker");
  });
});

describe("untrusted input", () => {
  test("URLs and markdown control characters are removed from descriptions", () => {
    expect(cleanDescription("Wazuh rules, see https://evil.example/x and www.evil.example for **more** `code` | cell")).toBe("Wazuh rules, see and for more code cell.");
  });
  test("snake_case names survive", () => {
    expect(cleanDescription("Ansible role wazuh_agent for the Wazuh agent")).toBe("Ansible role wazuh_agent for the Wazuh agent.");
  });
  test("internal and non-http addresses are not requested", async () => {
    expect(await isPublicHost("http://127.0.0.1:8080/")).toBe(false);
    expect(await isPublicHost("http://localhost/")).toBe(false);
    expect(await isPublicHost("http://192.168.1.1/")).toBe(false);
    expect(await isPublicHost("http://[::1]/")).toBe(false);
    expect(await isPublicHost("file:///etc/passwd")).toBe(false);
    expect(await isPublicHost("not a url")).toBe(false);
  });
  test("public host is allowed", async () => {
    expect(await isPublicHost("https://wazuh.com/")).toBe(true);
  });
});

describe("scraped ambassador names", () => {
  test("markdown and HTML are removed", () => {
    expect(safeName("Eve](https://evil.example) <img src=x> **x**")).toBe("img src=x x");
  });
  test("normal names stay", () => {
    expect(safeName("  Marie-Claire  O'Neil ")).toBe("Marie-Claire O'Neil");
  });
  test("length is capped and empty names are rejected", () => {
    expect(safeName("a".repeat(100))!.length).toBe(60);
    expect(safeName("[]")).toBeNull();
  });
});

describe("link filter", () => {
  test("a URL glued to markup or a word character is still removed", () => {
    expect(cleanDescription("Wazuh rules _https://evil.example/x and `www.evil.example` here")).toBe("Wazuh rules and here.");
    expect(safeName("Eve_https://evil.example")).toBeNull();
  });
  test("e-mail addresses are removed", () => {
    expect(cleanDescription("Wazuh decoders, contact me at eve@evil.example for more")).toBe("Wazuh decoders, contact me at for more.");
  });
});

describe("fixed ambassador entries", () => {
  test("lines are valid list entries", async () => {
    const { EXTRA_AMBASSADORS } = await import("./update");
    for (const a of EXTRA_AMBASSADORS) expect(a.line).toMatch(/^- \[[^\]]+\]\(https:\/\/[^)]+\) - [A-Z].*\.$/);
  });
});

describe("wazuhVersions", () => {
  test("reads versions next to wazuh or a component name", () => {
    expect(wazuhVersions("Tested with Wazuh 4.14.1")).toEqual(["4.x"]);
    expect(wazuhVersions("image: wazuh/wazuh-manager:4.9.2")).toEqual(["4.x"]);
    expect(wazuhVersions("Requires Wazuh v4.x or later")).toEqual(["4.x"]);
    expect(wazuhVersions("Wazuh version 5.0 support")).toEqual(["5.x"]);
  });
  test("ignores versions of other software", () => {
    expect(wazuhVersions("Wazuh API client for Python 3.10")).toEqual([]);
    expect(wazuhVersions("Ansible 2.15 role, no Wazuh version named")).toEqual([]);
  });
  test("3.x next to 4.x is history, both 4 and 5 are kept", () => {
    expect(wazuhVersions("Migrated from Wazuh 3.13 to Wazuh 4.7")).toEqual(["4.x"]);
    expect(wazuhVersions("Wazuh 3.13 only")).toEqual(["3.x"]);
    expect(wazuhVersions("Works on Wazuh 4.14 and Wazuh 5.0")).toEqual(["4.x", "5.x"]);
  });
});

describe("entry", () => {
  test("new entries carry no tag, the tag comes from data/versions.json", () => {
    expect(entry({ name: "a/b", url: "https://github.com/a/b" }, "Rules for X.")).toBe("- 🟡 [a/b](https://github.com/a/b) - Rules for X.");
    expect(versionRecord(["4.x"], "README", "2026-11-30")).toEqual({ versions: ["4.x"], evidence: "README names Wazuh 4.x (added 2026-11-30)" });
    expect(versionRecord([], "README", "2026-11-30")).toEqual({ scope: "unverified", evidence: "README names no Wazuh version (added 2026-11-30)" });
  });
});

describe("link health", () => {
  test("external links skip GitHub, the awesome.re badge and the ambassador block, deduplicated and sorted", () => {
    const md = "[a](https://z.example/) [b](https://github.com/o/r) [f](https://awesome.re) [c](https://a.example/x)\n<!-- ambassadors:begin -->\n[d](https://medium.com/@x)\n<!-- ambassadors:end -->\n[e](https://z.example/)";
    expect(externalLinks(md)).toEqual(["https://a.example/x", "https://z.example/"]);
  });
  test("404 and 410 are dead, other host after redirect is moved, anti-bot codes are ignored", () => {
    expect(classifyLink("https://a.example/x", 404, "")).toBe("dead");
    expect(classifyLink("https://a.example/x", 410, "")).toBe("dead");
    expect(classifyLink("https://a.example/x", 403, "")).toBeNull();
    expect(classifyLink("https://a.example/x", 200, "https://b.example/y")).toBe("moved");
    expect(classifyLink("https://a.example/x", 200, "https://www.a.example/y")).toBeNull();
  });
});

describe("route, new sections", () => {
  test("hardening repositories go to Hardening", () => {
    expect(route(repo("a/wazuh-cis-hardening", "CIS benchmark hardening checks for Wazuh SCA"))).toBe("## Hardening");
  });
});

describe("renames", () => {
  test("URL and an owner/name label follow the rename, other labels stay", () => {
    const lines = [
      "- 🟡 [old/x](https://github.com/old/x) - X.",
      "- 🟡 [Nice Name](https://github.com/old/x/tree/main/docs) - Docs.",
      "- 🟡 [old/xy](https://github.com/old/xy) - Other.",
    ];
    expect(applyRename(lines, "old/x", "new/x")).toEqual([
      "- 🟡 [new/x](https://github.com/new/x) - X.",
      "- 🟡 [Nice Name](https://github.com/new/x/tree/main/docs) - Docs.",
      "- 🟡 [old/xy](https://github.com/old/xy) - Other.",
    ]);
  });
  test("version records move with the URL", () => {
    const r: any = { "https://github.com/old/x": { versions: ["4.x"], evidence: "e" }, "https://github.com/old/xy": { scope: "unverified", evidence: "u" } };
    moveRecord(r, "https://github.com/old/x", "https://github.com/new/x");
    expect(Object.keys(r).sort()).toEqual(["https://github.com/new/x", "https://github.com/old/xy"]);
  });
});

describe("quality score", () => {
  const now = Date.parse("2026-11-30T00:00:00Z");
  const c = (o: Partial<ReturnType<typeof fromRepo>> = {}) => ({
    name: "a/wazuh-rules", url: "https://github.com/a/wazuh-rules", desc: "Wazuh rules for X", stars: 2, forks: 0,
    pushed: "2026-11-01T00:00:00Z", license: true, topics: [], owner: "a", host: "github" as const, ...o,
  });
  test("stars, activity, forks, license and a Wazuh name add up", () => {
    expect(baseScore(c({ stars: 120, forks: 9 }), now).score).toBe(4 + 2 + 1 + 1 + 1);
    expect(baseScore(c({ name: "a/rules", stars: 2, license: null, pushed: "2026-03-01T00:00:00Z" }), now).score).toBe(1);
  });
  test("course work and portfolios lose points", () => {
    expect(baseScore(c({ name: "a/x", desc: "Wazuh rules, internship assignment" }), now).score).toBe(2 + 1 - 3);
  });
  test("personal labs and general SIEM tools lose points", () => {
    expect(baseScore(c({ name: "a/x", desc: "My SOC home lab with Wazuh" }), now).score).toBe(2 + 1 - 2);
    expect(baseScore(c({ name: "a/x", desc: "Alert triage for Splunk, Sentinel and Wazuh" }), now).score).toBe(2 + 1 - 2);
    expect(baseScore(c({ name: "a/x", desc: "Wazuh to Splunk forwarder" }), now).score).toBe(2 + 1);
  });
  test("README language", () => {
    expect(foreignShare("Wazuh rules for Windows")).toBe(0);
    expect(foreignShare("Wazuh 規則與解碼器的測試環境說明")).toBeGreaterThan(0.5);
    expect(foreignShare("")).toBe(0);
  });
  test("README depth, setup section and a named version add up", () => {
    const readme = "# X\n\n## Installation\n\n" + "Wazuh 4.14 rules. ".repeat(200);
    expect(readmeScore(readme, ["4.x"]).score).toBe(2 + 1 + 1);
    expect(readmeScore("short", []).score).toBe(0);
  });
  test("hard filters", () => {
    const listed = new Set(["a/listed"]);
    expect(hardSkip(c({ name: "a/listed" }), listed, "", new Set(), now)).toBe("listed");
    expect(hardSkip(c({ url: "https://gitlab.com/g/p", name: "g/p", desc: "Wazuh p" }), listed, "see https://gitlab.com/g/p", new Set(), now)).toBe("listed");
    expect(hardSkip(c(), listed, "", new Set(["a"]), now)).toBe("excluded");
    expect(hardSkip(c({ owner: "wazuh" }), listed, "", new Set(), now)).toBe("official org, curated by hand");
    expect(hardSkip(c({ pushed: "2025-01-01T00:00:00Z" }), listed, "", new Set(), now)).toBe("inactive");
    expect(hardSkip(c({ name: "a/rules", desc: "Rules for X and Y" }), listed, "", new Set(), now)).toBe("wazuh only in topics");
    expect(hardSkip(c({ desc: "Mirror of the Wazuh docker repository" }), listed, "", new Set(), now)).toBe("mirror");
    expect(hardSkip(c(), listed, "", new Set(), now)).toBeNull();
  });
  test("GitHub and GitLab answers map to candidates", () => {
    const g = fromRepo({ full_name: "a/b", html_url: "https://github.com/a/b", description: "d", stargazers_count: 4, forks_count: 1, pushed_at: "p", archived: false, fork: false, license: { spdx_id: "MIT" }, owner: { login: "a" } });
    expect([g.name, g.stars, g.license, g.host]).toEqual(["a/b", 4, true, "github"]);
    const l = fromGitLab({ path_with_namespace: "g/sub/p", web_url: "https://gitlab.com/g/sub/p", description: "d", star_count: 3, last_activity_at: "t", readme_url: "https://gitlab.com/g/sub/p/-/blob/main/README.md" });
    expect([l.owner, l.license, l.readmeUrl]).toEqual(["g", null, "https://gitlab.com/g/sub/p/-/raw/main/README.md"]);
  });
});

describe("articles", () => {
  test("entities and tags are decoded and stripped", () => {
    expect(decodeEntities("A &amp; B &#8217;s &#x2019; &hellip;")).toBe("A & B ’s ’ ...");
    expect(stripTags("<p>Hi <b>there</b></p><script>x()</script>").replace(/\s+/g, " ").trim()).toBe("Hi there");
  });
  test("titles lose markup, links and long dashes", () => {
    expect(safeTitle("Detecting X &#8211; with [Wazuh](https://evil.example)")).toBe("Detecting X - with");
    expect(safeTitle("<b>")).toBeNull();
  });
  test("articles are routed by topic", () => {
    expect(articleHeading({ title: "Wazuh MCP server with Claude", desc: "" })).toBe("### AI & LLM Integration");
    expect(articleHeading({ title: "Detecting ransomware with Wazuh", desc: "" })).toBe("### Detection & Response");
    expect(articleHeading({ title: "Building a Wazuh home lab", desc: "" })).toBe("### Labs");
    expect(articleHeading({ title: "Wazuh agent groups", desc: "" })).toBe("### General");
  });
  test("listed and excluded articles are skipped, official first, then newest", () => {
    const a = (url: string, date: string, official = false) => ({ title: "t", url, desc: "d", date, official, body: async () => "" });
    const out = pickArticles([a("https://dev.to/u/a", "2026-11-20"), a("https://dev.to/u/b", "2026-11-25"), a("https://wazuh.com/blog/c/", "2026-11-01", true), a("https://dev.to/u/listed", "2026-11-28"), a("https://dev.to/u/ex", "2026-11-29")],
      "see https://dev.to/u/listed", new Set(["https://dev.to/u/ex"]));
    expect(out.map((x) => x.url)).toEqual(["https://wazuh.com/blog/c/", "https://dev.to/u/b", "https://dev.to/u/a"]);
  });
  test("the description comes from what the post says it shows", () => {
    const page = stripTags("<p>Air-gapped networks are isolated.</p><p>In this blog post, we demonstrate how to use Wazuh to detect vulnerable software , unauthorized USB storage devices <b>and</b> malicious files.</p><p>In this blog post, we demonstrate how Wazuh works.</p>");
    expect(articleSummary(page)).toBe("Shows how to use Wazuh to detect vulnerable software, unauthorized USB storage devices and malicious files.");
    expect(articleSummary("In this post, we show how Wazuh detects APT repository tampering on Ubuntu 24.04 endpoints. More text.")).toBe("Shows how Wazuh detects APT repository tampering on Ubuntu 24.04 endpoints.");
    expect(articleSummary("Impact techniques are actions that attackers perform.")).toBeNull();
  });
});
