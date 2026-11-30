# Project Architecture

awesome-wazuh is a curated index of Wazuh resources following the awesome-* project standard.

## 📁 Directory Structure

```text
awesome-wazuh/
├── README.md                    # Main entry point - curated link index
├── ARCHIVED.md                  # Entries removed because they were archived, deleted or failed the criteria
├── CHANGELOG.md                 # Dated record of changes to the list and the tooling
├── LICENSE                      # MIT License
├── CONTRIBUTING.md              # Contribution guidelines and inclusion criteria
├── CONTRIBUTORS.md              # Contributors list
├── ARCHITECTURE.md              # This file
│
├── versions/                    # Generated daily: the list split by Wazuh version
│   ├── wazuh-4.x.md
│   ├── wazuh-5.x.md
│   ├── wazuh-3.x.md             # End of life, kept while entries name it
│   ├── version-independent.md
│   └── unverified.md
│
├── data/
│   ├── versions.json            # Version evidence for every entry (source of the tags)
│   └── excluded.txt             # Projects the daily update must never add
│
├── scripts/
│   ├── update.ts                # Daily updater (discovery, health, releases, tags, pages)
│   ├── versions.ts              # Release status, tags and version pages (pure functions)
│   └── *.test.ts                # bun test suites
│
├── deploy/                      # systemd units and scripts for the server that runs the update
│
├── .github/workflows/
│   └── validate.yml             # Tests, markdownlint and awesome-lint on push and pull request
│
├── docs/                        # Reference and supplementary guides
│   ├── index.md                 # Navigation hub (internal reference)
│   ├── deployment.md            # Deployment methods overview
│   ├── compliance.md            # Compliance frameworks reference
│   ├── integrations.md          # Integration guide
│   ├── rules.md                 # Rules and detection reference
│   ├── ambassador.md            # Ambassador program info
│   ├── getting-started/
│   │   └── quickstart.md        # Quick start for beginners
│   └── resources/
│       ├── official-links.md    # Verified official resources
│       ├── community-resources.md # Community content
│       └── source-guide.md      # Resource type explanations
│
└── examples/                    # Ready-to-use templates
    ├── docker-compose/          # Docker deployment
    ├── terraform/               # Infrastructure as Code
    ├── ansible/                 # Multi-host automation
    └── README.md                # Examples guide
```

## 🎯 Design Principles

### 1. **Awesome-* Standard**

- README.md is the single entry point (not scattered across docs/)
- Pure link index format (link + 1-2 line description)
- Badge system: 🟢 Official | 🟡 Community
- No content duplication of official Wazuh documentation
- Link to official docs, not replicate them

### 2. **Discoverability**

- Complete Table of Contents in README
- Clear categories organized by use case
- Searchable (Ctrl+F) with logical heading hierarchy
- The same entries split by Wazuh version in `versions/`

### 3. **Practicality**

- Links to real resources (no marketing)
- Verified HTTP 200 status
- Concrete, useful descriptions
- Examples for hands-on learning

### 4. **Accessibility**

- Beginner-friendly overview in README
- Multiple difficulty levels referenced
- Different roles (DevOps, CISO, SOC)
- Multiple deployment options shown

### 5. **Maintainability**

- Single source of truth: README.md for entries, `data/versions.json` for their versions
- Generated files (`versions/`, the release lines and the status paragraph in README) are never edited by hand
- Supporting docs/ for context only
- Easy to add/remove resources

## 📄 File Purposes

### README.md

- **Type**: Main curated index
- **Audience**: Everyone
- **Content**: Links to all major Wazuh resources
- **Format**: Markdown with badges, version tags and TOC
- **Update**: Daily by the updater, by hand through pull requests

### docs/

Used for supplementary reference only, not the main navigation.

- **docs/deployment.md**: Overview of deployment options with decision matrix
- **docs/compliance.md**: Compliance framework reference
- **docs/integrations.md**: Integration categories and examples
- **docs/rules.md**: Rules, detection modules, Synology-specific content
- **docs/ambassador.md**: Ambassador program information
- **docs/index.md**: Internal hub (reference only, not entry point)

### examples/

Ready-to-use templates for different deployment scenarios:

- **docker-compose/**: Single-node or multi-node Docker setup
- **terraform/**: Cloud infrastructure as code (OpenTofu compatible)
- **ansible/**: Multi-host deployment automation

### Support Files

- **LICENSE**: MIT (permissive, encourages use)
- **CONTRIBUTING.md**: How to contribute resources
- **CONTRIBUTORS.md**: Credits and acknowledgments
- **ARCHITECTURE.md**: This file

## 🔗 Content Organization

### README.md Sections

1. **Official Documentation** - Wazuh official resources
2. **Wazuh Versions** - Release status, links to the version pages, and one subsection per tracked major version (4.x, 5.x)
3. **Getting Started** and **Setup Guides** - Entry points for new users
4. **Deployment** - Docker, Kubernetes, Terraform / OpenTofu, configuration management, virtual machines
5. **Rules & Detection** - Rule testing, community and vendor-specific rules, detection modules
6. **Integrations** - Alerting, ticketing, threat intelligence, cloud platforms, SOAR, custom integrations
7. **Architecture & Performance** - Server cluster, load balancing, indexer tuning and retention
8. **Hardening** - Securing the Wazuh APIs and endpoint hardening with SCA
9. **Maintenance** - Backup and restore, upgrade and migration, troubleshooting, known issues
10. **Tools & Utilities** - Utilities, AI and MCP tools
11. **Compliance** - Regulatory framework mappings
12. **Training & Certification** - Learning resources
13. **Guides & Tutorials** - Blogs, AI and LLM integration, detection and response, labs, general articles
14. **Wazuh Ambassadors** - Ambassador blogs, rebuilt daily from the Wazuh newsroom
15. **Community**, **Examples**, **Contributing**, **Footnotes**

### Version Tags

Each entry has a record in `data/versions.json`, keyed by its URL:

- `{"versions": ["4.x", "5.x"], "evidence": "..."}`: the README, files, page or release name these majors.
- `{"scope": "current", ...}`: the entry links `documentation.wazuh.com/current/`, so it covers whatever version that path serves.
- `{"scope": "independent", ...}`: community channels, program pages, indexes, services not tied to a release.
- `{"scope": "unverified", ...}`: no version found, or the page could not be read.

The updater rebuilds the tags at the end of each entry from these records and the release status every day. Versions are stored as majors only; the label is derived: a major without a stable release is tagged `N.x pre-release`, otherwise `N.x`. A `current` record gets the major of the version the documentation index serves (the highest release notes page linked from `/current/release-notes/`). 3.x is end of life and keeps its plain tag. Records are evidence that an author worked with a version, not a compatibility guarantee.

A new entry added by hand with a tag gets a record from that tag ("Tag set by hand in README"); one without a tag starts as `unverified`. To change the version of an existing entry, edit its record, not the tag in README.

### Release Tracking

`scripts/versions.ts` reads `api.github.com/repos/wazuh/wazuh/releases` every day:

- per major from 4 up: the newest stable release and a newer pre-release, if any;
- the generated block of each "Wazuh N.x" subsection (between `<!-- release-N.x:begin -->` and `<!-- release-N.x:end -->`): release line, release notes and pinned documentation, each documentation link only once it answers 200;
- links pinned to one release (`github.com/wazuh/wazuh/blob/v5.0.0-rc2/...`) or documentation version (`documentation.wazuh.com/4.14/...`) move to the newest release of the same major, once the new URL answers 200;
- a major seen for the first time gets its own subsection and Contents line;
- the status paragraph between `<!-- versions:begin -->` and `<!-- versions:end -->` and the pages in `versions/`.

When Wazuh 5.0 reaches general availability nothing is edited by hand: the next run drops the `pre-release` labels, writes the 5.0.0 block, moves the `v5.0.0-rc2` links to `v5.0.0`, and moves `current` records to 5.x once the documentation serves 5.0. If the release API fails, these steps are skipped and the tags stay as they are.

### Discovery

The updater adds GitHub and GitLab projects that pass the hard filters in [CONTRIBUTING.md](CONTRIBUTING.md#inclusion-criteria) and a quality score of at least 9 (`QUALITY_MIN`), at most 10 a day (`MAX_ADD`):

| Signal | Points |
| --- | --- |
| Stars: 100+ / 30+ / 10+ / 3+ | 4 / 3 / 2 / 1 |
| Last push within 90 days / within a year | 2 / 1 |
| 5 or more forks | 1 |
| License (GitHub only) | 1 |
| README of 3000+ / 1000+ characters | 2 / 1 |
| Installation, usage or setup section in the README | 1 |
| README names a Wazuh version | 1 |
| `wazuh` in the repository name (built for Wazuh) | 1 |
| Name or description says homework, assignment, internship, portfolio or capstone | -3 |
| Name or description says home lab, SOC lab, personal notes or practice lab | -2 |
| Description names two or more other SIEMs (Splunk, QRadar, Sentinel, Elastic, ...) | -2 |

A project whose README has more than 10% non-Latin letters is skipped, since the list is in English. The threshold was set on the 309 eligible candidates of 2026-11-30: with 9 points, 12 passed (11 after the README language check), each a reusable Wazuh tool or detection package on review; with 6 points, 126 passed, many of them personal labs and general SIEM tools. Projects one point short are listed in the run summary (`near_misses`) for review by hand; a maintainer can add any of them. Articles come from the Wazuh blog Engineering category (posts up to 45 days old) and dev.to (tag `wazuh`, 10 or more reactions, 4 or more minutes of reading, up to a year old, "Wazuh" in the title); at most 3 a day. Security advisories, partnership news and announcements are skipped. The description of a Wazuh blog post is the sentence where the post says what it shows ("In this blog post, we demonstrate how ..."); the excerpt is used only when there is none.

### docs/ Sections

Reference and supplementary content. These are not primary navigation; they support the README links.

- **deployment.md**: Decision matrix + overview of deployment methods
- **compliance.md**: Summary of compliance frameworks
- **integrations.md**: Integration categories and options
- **rules.md**: Rules and detection modules with Synology vendor content
- **ambassador.md**: Ambassador program details
- **getting-started/quickstart.md**: Beginner quick start
- **resources/*.md**: Detailed resource lists

## 📊 Link Classification

### Badges

- 🟢 **Official**: Created or maintained by Wazuh
- 🟡 **Community**: Community-created or maintained, including third-party products

### Link Quality Standards

- ✅ URL is accessible (HTTP 200)
- ✅ Content is relevant to Wazuh
- ✅ Information is current (not obsolete)
- ✅ Description is concrete (no marketing language)
- ✅ 1-2 lines maximum

## 🔄 Update Frequency

- **README.md and versions/**: Daily by the updater (discovery, health, releases, tags)
- **Pull requests**: Validated by GitHub Actions (`bun test`, markdownlint, awesome-lint)
- **docs/*.md**: Quarterly review
- **examples/**: Monthly (ensure working templates)
- **Full audit**: Annually

## 🚀 Why This Structure?

**Why README is the entry point:**

- Familiar to everyone (standard for GitHub projects)
- Single place to find everything
- Easy to maintain (one file, not scattered)
- awesome-* standard format

**Why version pages instead of a tree per version:**

- Most entries work with several versions or name none; one list with tags avoids copies of the same entry
- The pages give the split view and are rebuilt from the same data every day, so they cannot drift from README

**Why docs/ is supplementary:**

- Provides context for reference
- Not meant to duplicate official Wazuh docs
- Links to official docs for full details
- Keeps README focused

**Why examples/ included:**

- Reduces time-to-value
- Real, working deployment code
- Multiple platforms (Docker, Terraform, Ansible)
- Hands-on learning

## 👥 Governance

### Contributing Process

1. Verify link works (HTTP 200)
2. Identify correct category and badge
3. Write 1-2 line description (concrete, useful)
4. Submit PR with link verification
5. Maintainer reviews and merges

### Maintenance Responsibilities

**Daily** (automatic): discovery, archived and renamed repositories, release status, tags, version pages, dead link report.

**Monthly**:

- Review automatic additions and the near misses in the run summary
- Review submitted resources

**Quarterly**:

- Update compliance information
- Review compliance framework changes
- Reclassify entries listed in `versions/unverified.md`

**Annually**:

- Architecture review
- Category effectiveness evaluation
- Plan major updates

## 🔐 Code of Conduct

- Respectful communication
- No harassment or discrimination
- Good faith in contributions assumed
- Conflicts handled professionally

## 📚 References

- [Awesome Manifest](https://github.com/sindresorhus/awesome/blob/main/awesome.md)
- [awesome-mac](https://github.com/jaywcjlove/awesome-mac) - Example model
- [Contributing Guidelines](./CONTRIBUTING.md)

---

- **Last Updated**: November 30, 2026
- **Status**: Active Curation
- **Maintainer**: Adam Pielak (<tick@wazuh.blog>), original curator Franco Tampieri (TTlab)
