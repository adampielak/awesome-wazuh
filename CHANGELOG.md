# Changelog

## 2026-11-14

- Fork of TTlab-Research/awesome-wazuh taken over by Adam Pielak; contact points in README.md, CONTRIBUTING.md, CONTRIBUTORS.md and docs/ changed.
- README.md rebuilt to the awesome-lint rules: title, Contents, entry format, Footnotes with fork credit; duplicate and dead links removed.
- Wazuh.blog added under Guides & Tutorials > Blogs.
- Ambassador Blogs section, built from the Wazuh Ambassadors newsroom.
- ARCHIVED.md for archived and deleted repositories; data/excluded.txt for skipped repositories.
- scripts/update.ts with tests: daily health check, discovery of new repositories, ambassador blogs.
- deploy/: daily job, systemd user units and installer.
- 51 community repositories added from the first discovery run, reviewed by hand.

## 2026-11-14 (2)

- Adam Pielak (wazuh.blog) added to Ambassador Blogs as a fixed entry in scripts/update.ts (EXTRA_AMBASSADORS), not featured in the newsroom.

## 2026-11-28

- scripts/update.ts: the ambassador refresh fetched a CloudFront copy of the newsroom up to 3 days old, whose WordPress nonce had expired, so admin-ajax returned 403 and only the first 9 of ~480 posts were parsed (refresh skipped on most days). The newsroom request now carries a cache-busting query string; a failed admin-ajax page is logged with its status.

## 2026-11-30

- Wazuh state checked against GitHub releases and documentation: 4.14.11 is the latest stable release, 5.0 has prereleases only (v5.0.0-rc2), 5.0 documentation is not published.
- README.md: new Wazuh Versions section (4.x and 5.x pre-release); new sections Rule Testing, Architecture & Performance, Hardening, Upgrade & Migration, Troubleshooting.
- README.md: version tags (`4.x`, `5.x pre-release`, `3.x`) on entries tied to one major version, from the versions named in each project's README; tag legend in Footnotes; 4.x documentation links pinned to `/4.14/`.
- README.md: 46 entries added (40 official pages, posts and files, 6 community repositories), 149 to 194 entries outside Ambassador Blogs; descriptions checked against the page text.
- README.md: 5 dead documentation links replaced with current pages, 1 redirect updated, the Teams/Shuffle blog post (404) replaced by the current Shuffle integration post, YouTube channel URL updated, Official Ruleset link moved from v4.14.10 to v4.14.11.
- SIEM Intelligence training removed (page returns 404), recorded in ARCHIVED.md.
- scripts/update.ts: version tags for new repositories from their README; MAX_REMOVE guard against mass removal; report-only link health check for non-GitHub links and GitLab candidate search; deterministic ordering of discovered repositories; Hardening section routing.
- .markdownlint-cli2.jsonc: line length rule off for list entries; bare emails wrapped.
- CONTRIBUTING.md, ARCHITECTURE.md, deploy/README.md: version tag rules, section list, new summary fields and environment variables.

## 2026-11-30 (2)

- scripts/versions.ts: release tracking per major from the wazuh/wazuh releases API and the documentation index; generated release blocks, a status paragraph and pages in versions/ (5.x, 4.x, 3.x, version-independent, not verified); pinned release and documentation links move to the newest release of the same major. A 5.x GA release needs no hand edits.
- data/versions.json: one record per entry with the evidence for its version; the 159 entries without a tag reviewed: 37 tagged from the versions their pages name (31 4.x, 5 4.x and 5.x, 1 3.x), 14 version-independent, 61 following the current documentation, 46 not verified, 1 removed.
- scripts/update.ts: discovery scores projects (activity, README, license, setup section, Wazuh version, name) instead of a 10-star floor; threshold 9 points, at most 10 projects a run; personal labs and general SIEM tools lose points; READMEs not in English are skipped; candidates one point short are reported.
- scripts/update.ts: GitLab projects and articles (Wazuh blog Engineering, dev.to) are added to README, not only reported; article descriptions come from the sentence where the post says what it shows.
- scripts/update.ts: ambassador blogs listed in data/excluded.txt are skipped; 3 Medium profiles that return 404 excluded and removed.
- README.md: 19 entries added (10 found by discovery, 3 Wazuh blog posts, 5 projects re-reviewed from the 17 rejected by the star floor, Q-Feeds), descriptions written from each project's README and sections corrected by hand; Atlantium-AI/wazuh-n8n-lab-setup removed (no README).
- 403 links checked in a browser: alistoir.com, Udemy, initmax and Medium profiles load; Udemy and initmax name no Wazuh version.
- .github/workflows/validate.yml: unit tests, markdownlint, shellcheck, version records and awesome-lint on every push and pull request.
- deploy/run-daily.sh, deploy/install.sh: data/versions.json and versions/ committed with README.md; symlink guard for data/ and versions/; versions.ts installed.
- ARCHITECTURE.md lint errors fixed; markdownlint covers *.md, deploy/ and versions/.
