# Contribution Guidelines

Thank you for helping to improve this list. Please read these guidelines before you open a pull request.

## Inclusion Criteria

An entry is accepted when it:

- Is directly related to Wazuh (manager, agent, indexer, dashboard, rules, integrations, operations).
- Works and is documented: a README that explains what it does and how to use it.
- Is maintained. Archived repositories and dead links are not listed in the main list.
- Is not a duplicate of an existing entry.
- Is free to use. Commercial products are accepted only with a substantial free or open source edition.

The daily update applies the same rules automatically to GitHub and GitLab projects. A project must pass every hard filter:

- `wazuh` in the name or description (a `wazuh` topic alone is not enough),
- at least 2 stars and a push in the last 365 days,
- not a fork, not archived, not a mirror, not another awesome list,
- a usable English description and a README in English that mentions Wazuh,
- not offensive tooling (exploits, loaders, evasion), unless it is detection content.

It is then scored for quality, usefulness and currency, and added only with 9 points or more. The table of points is in [ARCHITECTURE.md](ARCHITECTURE.md#discovery). Stars count, but a well documented, maintained project built for Wazuh can pass with a few stars, and a general tool or a write-up of one person's lab will not pass on stars alone. Projects one point short are listed in the job log for review by hand, and a maintainer can add any project that meets the criteria above whatever its score.

Repositories of the official `wazuh` organization are curated by hand.

## Entry Format

```markdown
- 🟡 [Name](https://link) - Description.
```

- 🟢 for official Wazuh resources, 🟡 for community resources.
- The link and the description are separated by ` - `.
- The description starts with an uppercase letter and ends with a period.
- Keep it to one sentence. Say what the resource does, not how good it is.
- Use the correct names: Wazuh, OpenSearch, Kubernetes, Terraform, Ansible, GitHub.
- Add new entries at the bottom of the matching section.
- Add a version tag in backticks after the period when the resource is tied to a Wazuh major version, as in ``- 🟡 [Name](https://link) - Description. `4.x` ``. Use `4.x`, `5.x pre-release` (until 5.0 is generally available) or `3.x`, and only when the resource's README, release or documentation names that version. Leave version-independent resources untagged. The daily update turns the tag into a record in [`data/versions.json`](data/versions.json) and rebuilds the tags from there; to change the version of an existing entry, edit its record and give the evidence.
- Resources specific to one major version (release notes, upgrade and migration guides) go under [Wazuh Versions](README.md#wazuh-versions).

## How to Contribute

1. Fork the repository and create a branch: `git checkout -b add/resource-name`.
2. Add the entry in the right section of `README.md`.
3. Check the list: `bunx awesome-lint README.md`.
4. Open a pull request titled `Add Name of Resource`. In the description, say why the resource belongs on the list.

One pull request per entry, unless the entries are closely related.

## Removing or Correcting an Entry

- Broken link, outdated description, wrong section: open a pull request with the fix or an [issue](https://github.com/adampielak/awesome-wazuh/issues).
- An entry that the daily update keeps adding but should not be on the list: add `owner/repo`, `owner` or the full URL of an article or ambassador blog to [`data/excluded.txt`](data/excluded.txt) in a pull request, with a short reason as a `#` comment.
- Archived or deleted repositories are moved to [ARCHIVED.md](ARCHIVED.md) automatically.

## Daily Update

[`scripts/update.ts`](scripts/update.ts) runs once a day. It:

1. Checks every listed GitHub repository: archived or deleted ones go to `ARCHIVED.md`, renamed ones get the new URL.
2. Reads the Wazuh releases and updates the [Wazuh Versions](README.md#wazuh-versions) section: release lines, links pinned to a release, a new subsection for a new major version, and the move from pre-release to general availability.
3. Searches GitHub and GitLab for new projects that pass the inclusion criteria and the score (at most 10 a day), records the Wazuh major versions their README names, and appends them to the matching section.
4. Adds new how-to articles from the Wazuh blog and dev.to (at most 3 a day).
5. Rebuilds the [Wazuh Ambassadors](README.md#wazuh-ambassadors) section from the official [Wazuh Ambassadors newsroom](https://wazuh.com/newsroom/source/ambassadors/).
6. Rebuilds the version tags and the pages in [`versions/`](versions/) from `data/versions.json`.

It also reports, without changing the list, dead or moved links outside GitHub. If more than 5 entries would be removed in one run, nothing is removed and the summary in the job log says why. The result is checked with `awesome-lint` before it is committed. Automatic additions are reviewed by hand and moved or reworded when needed, so a pull request that improves an automatic entry is welcome.

## Code of Conduct

Be respectful and constructive. Report problems to the maintainer.

## Maintainer

Adam Pielak ([@adampielak](https://github.com/adampielak)), <tick@wazuh.blog>.
