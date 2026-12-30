# Awesome Wazuh [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

> [Wazuh](https://wazuh.com/) is a free and open source security platform that unifies XDR and SIEM protection for endpoints and cloud workloads.

Documentation, deployment code, rules, integrations, tools and community knowledge for Wazuh. New community repositories are checked daily and added when they meet the [inclusion criteria](CONTRIBUTING.md#inclusion-criteria).

Wazuh 5.0 changes the agent protocol, the analysis engine and the upgrade path, so check the [version tags](#footnotes) before you use a resource. The Wazuh Versions section shows the current release status and links the list split by major version.

## Contents

- [Official Documentation](#official-documentation)
- [Wazuh Versions](#wazuh-versions)
  - [Wazuh 4.x](#wazuh-4x)
  - [Wazuh 5.x](#wazuh-5x)
- [Getting Started](#getting-started)
- [Setup Guides](#setup-guides)
- [Deployment](#deployment)
  - [Docker](#docker)
  - [Kubernetes](#kubernetes)
  - [Terraform / OpenTofu](#terraform--opentofu)
  - [Configuration Management](#configuration-management)
  - [Virtual Machines](#virtual-machines)
- [Rules & Detection](#rules--detection)
  - [Rule Testing](#rule-testing)
  - [Community Rules](#community-rules)
  - [Vendor-Specific Rules](#vendor-specific-rules)
  - [Detection Modules](#detection-modules)
- [Integrations](#integrations)
  - [Alerting](#alerting)
  - [Ticketing](#ticketing)
  - [Threat Intelligence](#threat-intelligence)
  - [Cloud Platforms](#cloud-platforms)
  - [SOAR](#soar)
  - [Custom Integrations](#custom-integrations)
- [Architecture & Performance](#architecture--performance)
- [Hardening](#hardening)
- [Maintenance](#maintenance)
  - [Backup & Restore](#backup--restore)
  - [Upgrade & Migration](#upgrade--migration)
  - [Troubleshooting](#troubleshooting)
  - [Known Issues](#known-issues)
- [Tools & Utilities](#tools--utilities)
  - [Utilities](#utilities)
  - [AI & MCP](#ai--mcp)
- [Compliance](#compliance)
- [Training & Certification](#training--certification)
- [Guides & Tutorials](#guides--tutorials)
  - [Blogs](#blogs)
  - [AI & LLM Integration](#ai--llm-integration)
  - [Detection & Response](#detection--response)
  - [Labs](#labs)
  - [General](#general)
- [Wazuh Ambassadors](#wazuh-ambassadors)
  - [Ambassador Blogs](#ambassador-blogs)
- [Community](#community)
- [Examples](#examples)

## Official Documentation

- 🟢 [Wazuh Documentation](https://documentation.wazuh.com/) - Installation, configuration, and usage guides. `5.x`
- 🟢 [Architecture Overview](https://documentation.wazuh.com/current/getting-started/architecture.html) - System design and components. `5.x`
- 🟢 [API Reference](https://documentation.wazuh.com/current/user-manual/api/reference.html) - REST API endpoints. `5.x`
- 🟢 [Wazuh Blog](https://wazuh.com/blog/) - Weekly technical articles from the Wazuh team.
- 🟢 [Release Notes](https://documentation.wazuh.com/current/release-notes/index.html) - Version history and changelog. `5.x`
- 🟢 [wazuh-documentation](https://github.com/wazuh/wazuh-documentation) - Sphinx source of the official documentation, with a branch for each Wazuh release. `4.x` `5.x`

## Wazuh Versions

<!-- versions:begin -->

Release status from the [wazuh/wazuh releases](https://github.com/wazuh/wazuh/releases), checked daily: 5.x: latest stable release 5.0.0 (2026-12-15), pre-release 5.0.1-rc1; 4.x: latest stable release 4.14.12 (2026-12-21). Links to `/current/` documentation cover 5.0 and carry its tag.

The whole list split by version, with the evidence for each entry: [Wazuh 5.x](versions/wazuh-5.x.md) (76), [Wazuh 4.x](versions/wazuh-4.x.md) (92), [Wazuh 3.x](versions/wazuh-3.x.md) (2), [version-independent](versions/version-independent.md) (128), [not verified](versions/unverified.md) (47).

<!-- versions:end -->

### Wazuh 4.x

<!-- release-4.x:begin -->

Latest stable 4.x release: 4.14.12 (2026-12-21).

- 🟢 [Wazuh 4.14.12](https://github.com/wazuh/wazuh/releases/tag/v4.14.12) - Latest stable 4.x release, published 2026-12-21. `4.x`
- 🟢 [4.14.12 Release Notes](https://documentation.wazuh.com/4.14/release-notes/release-4-14-12.html) - Fixes and changes in 4.14.12. `4.x`
- 🟢 [Wazuh 4.14 Documentation](https://documentation.wazuh.com/4.14/index.html) - Documentation pinned to 4.14, independent of what `/current/` points to. `4.x`

<!-- release-4.x:end -->

- 🟢 [Upgrade Guide](https://documentation.wazuh.com/4.14/upgrade-guide/index.html) - Upgrade order and procedures for the indexer, server, dashboard and agents within 4.x. `4.x`

### Wazuh 5.x

Wazuh 5.0 moves agent to manager traffic to HTTPS, replaces `analysisd` with the new Wazuh Engine, runs every installation in cluster mode and enrolls agents with tokens.

<!-- release-5.x:begin -->

Latest stable 5.x release: 5.0.0 (2026-12-15). Next version in pre-release: 5.0.1-rc1 (2026-12-28).

- 🟢 [Wazuh 5.0.0](https://github.com/wazuh/wazuh/releases/tag/v5.0.0) - Latest stable 5.x release, published 2026-12-15. `5.x`
- 🟢 [5.0.0 Release Notes](https://documentation.wazuh.com/5.0/release-notes/release-5-0-0.html) - Fixes and changes in 5.0.0. `5.x`
- 🟢 [Wazuh 5.0 Documentation](https://documentation.wazuh.com/5.0/index.html) - Documentation pinned to 5.0, independent of what `/current/` points to. `5.x`
- 🟢 [Wazuh 5.0.1-rc1](https://github.com/wazuh/wazuh/releases/tag/v5.0.1-rc1) - Latest 5.x pre-release, published 2026-12-28. Not for production. `5.x`

<!-- release-5.x:end -->

- 🟢 [wazuh-migrate-identity.py](https://github.com/wazuh/wazuh/blob/v5.0.0/tools/migration/wazuh-migrate-identity.py) - Official script that carries agents, groups, group configuration, the enrollment password and API users from a 4.x manager into a fresh 5.0 installation. `5.x`
- 🟢 [wazuh-indexer-security-analytics](https://github.com/wazuh/wazuh-indexer-security-analytics) - Fork of the OpenSearch Security Analytics plugin for the Wazuh indexer (detection rules, findings, alerts), developed on 5.0 branches. `5.x`

## Getting Started

- 🟢 [Installation Guide](https://documentation.wazuh.com/current/installation-guide/) - Step-by-step deployment instructions. `5.x`
- 🟢 [Quickstart](https://documentation.wazuh.com/current/quickstart.html) - All-in-one installation for a first test environment. `5.x`
- 🟢 [Wazuh Cloud](https://cloud.wazuh.com/) - Managed SaaS option with a free trial.

## Setup Guides

Step-by-step setup walkthroughs for Wazuh installation, configuration, and operational tasks.

- 🟡 [samma-io/wazuh-help](https://github.com/samma-io/wazuh-help) - Setup help, troubleshooting, and operational notes for Wazuh deployments.

## Deployment

### Docker

- 🟢 [Official Docker Guide](https://documentation.wazuh.com/current/deployment-options/docker/index.html) - Container deployment documentation. `5.x`
- 🟢 [wazuh-docker](https://github.com/wazuh/wazuh-docker) - Docker Compose files and images for single-node and multi-node stacks. `4.x` `5.x`
- 🟡 [TridentStack/wazuh-docker-secure](https://github.com/TridentStack/wazuh-docker-secure) - Secure Wazuh deployment automation for Docker with enhanced password management, certificate generation, and security hardening.

### Kubernetes

- 🟢 [Official Kubernetes Guide](https://documentation.wazuh.com/current/deployment-options/deploying-with-kubernetes/index.html) - Kubernetes cluster deployment. `5.x`
- 🟢 [wazuh-kubernetes](https://github.com/wazuh/wazuh-kubernetes) - Kubernetes manifests for a Wazuh cluster. `4.x` `5.x`
- 🟡 [morgoved/wazuh-helm](https://github.com/morgoved/wazuh-helm) - Helm chart for Wazuh. `4.x`
- 🟡 [MaximeWewer/wazuh-operator](https://github.com/MaximeWewer/wazuh-operator) - Kubernetes operator for Wazuh. `4.x`
- 🟡 [pyToshka/docker-wazuh-agent](https://github.com/pyToshka/docker-wazuh-agent) - Wazuh agent container image with manifests for monitoring Kubernetes clusters (EKS, AKS, GKE). `4.x`
- 🟡 [MaximeWewer/wazuh-agent-helm](https://github.com/MaximeWewer/wazuh-agent-helm) - Helm chart that deploys the Wazuh agent as a DaemonSet, with chart versions that follow agent releases. `4.x`

### Terraform / OpenTofu

- 🟡 [Terraform/OpenTofu Provider](https://github.com/grulicht/terraform-provider-wazuh) - Community provider for the Wazuh API. `4.x`
- 🟡 [Terraform Registry](https://registry.terraform.io/providers/grulicht/wazuh) - Registry entry of the community provider. `4.x`
- 🟢 [Feature Request](https://github.com/wazuh/wazuh/issues/20176) - Official Wazuh provider (planned).

### Configuration Management

- 🟢 [Official Ansible Guide](https://documentation.wazuh.com/current/deployment-options/deploying-with-ansible/index.html) - Multi-host deployment automation. `5.x`
- 🟢 [wazuh-ansible](https://github.com/wazuh/wazuh-ansible) - Ansible roles and playbooks. The main branch deploys Wazuh 5.0 and later; use the `v4.14.x` tags for 4.x. `4.x` `5.x`
- 🟡 [aleemladha/ludus_wazuh_agent](https://github.com/aleemladha/ludus_wazuh_agent) - Ansible role that deploys Wazuh agents to Windows, Debian and Ubuntu hosts on Ludus ranges. `4.x`
- 🟢 [wazuh-puppet](https://github.com/wazuh/wazuh-puppet) - Puppet module that installs and configures the Wazuh manager and agent. `4.x`
- 🟡 [cisagov/ansible-role-wazuh-agent](https://github.com/cisagov/ansible-role-wazuh-agent) - Ansible role from CISA that installs the Wazuh agent.
- 🟡 [ruiiiijiiiiang/wazuh-flake](https://github.com/ruiiiijiiiiang/wazuh-flake) - NixOS modules that run the Wazuh agent, manager, indexer, dashboard and Filebeat as native systemd services, without containers. `4.x`

### Virtual Machines

- 🟢 [Virtual Machines (OVA/AMI)](https://github.com/wazuh/wazuh-virtual-machines) - Pre-built images for a quick proof of concept. `4.x` `5.x`

## Rules & Detection

- 🟢 [Rules Documentation](https://documentation.wazuh.com/current/user-manual/ruleset/index.html) - Rule syntax and optimization. `5.x`
- 🟢 [Custom Rules Guide](https://documentation.wazuh.com/current/user-manual/ruleset/rules/custom.html) - Writing and testing custom rules. `5.x`
- 🟢 [Official Ruleset](https://github.com/wazuh/wazuh/tree/v4.14.12/ruleset) - Default rules, decoders, CDB lists and SCA policies shipped with Wazuh 4.14. `4.x`

### Rule Testing

- 🟢 [Testing Decoders and Rules](https://documentation.wazuh.com/current/user-manual/ruleset/testing.html) - Check custom decoders and rules against sample logs before deployment. `5.x`
- 🟢 [wazuh-logtest](https://documentation.wazuh.com/current/user-manual/reference/tools/wazuh-logtest.html) - Reference of the tool that runs a log line through decoding and rule matching. `5.x`
- 🟢 [wazuh-regex](https://documentation.wazuh.com/current/user-manual/reference/tools/wazuh-regex.html) - Test OS_Regex patterns used in decoders and rules. `5.x`
- 🟡 [zbalkan/wazuhdevenv](https://github.com/zbalkan/wazuhdevenv) - Python CLI that sets up a local Wazuh manager on Linux or WSL to develop custom rules and decoders and run regression tests before production. `4.x`

### Community Rules

General-purpose community rule collections.

- 🟡 [socfortress/Wazuh-Rules](https://github.com/socfortress/Wazuh-Rules) - Community rule collection. `4.x`
- 🟡 [bayusky/wazuh-custom-rules-and-decoders](https://github.com/bayusky/wazuh-custom-rules-and-decoders) - Custom Wazuh decoders and rules. `4.x`
- 🟡 [INFOKOM-KI/php2shell-wazuh-rules](https://github.com/INFOKOM-KI/php2shell-wazuh-rules) - Wazuh rules for php2shell exploit detection.
- 🟡 [theflakes/StoW](https://github.com/theflakes/StoW) - Sigma to Wazuh rule converter.
- 🟡 [fredycibersec/ENS-Wazuh-integration](https://github.com/fredycibersec/ENS-Wazuh-integration) - ENS (Esquema Nacional de Seguridad, RD 311/2022) compliance integration for Wazuh - SCA policies, detection rules and dashboards. `4.x`
- 🟡 [shahenwaz/wazuh-security-monitoring](https://github.com/shahenwaz/wazuh-security-monitoring) - A Wazuh SIEM project covering file integrity monitoring, Windows and SSH authentication detection, and security event analysis. `4.x`
- 🟡 [alonsobsd/wazuh-freebsd-ruleset](https://github.com/alonsobsd/wazuh-freebsd-ruleset) - Resources for a better integration between FreeBSD and Wazuh SIEM.
- 🟡 [zshguy/tyrian-detection-pack](https://github.com/zshguy/tyrian-detection-pack) - Compiler from Sigma to Wazuh, Splunk and Sentinel, with a ready SigmaHQ ruleset for Wazuh.
- 🟡 [heraclescap/sigwaz-cli](https://github.com/heraclescap/sigwaz-cli) - Convert Sigma detection rules to production-ready Wazuh XML. CLI tool with batch processing, ZIP input, field mapping, and config file support.
- 🟡 [RasheedFarhat/DaC-Pipeline](https://github.com/RasheedFarhat/DaC-Pipeline) - Automated Detection-as-Code (DaC) CI/CD pipeline for validating and programmatically deploying SIEM detection rules via GitHub Actions and the Wazuh API. `4.x`
- 🟡 [k1shlabs/COPY-FAIL-Detection-with-Wazuh-4.14.4](https://github.com/k1shlabs/COPY-FAIL-Detection-with-Wazuh-4.14.4) - Detection of the COPY FAIL Linux local privilege escalation (authencesn page cache write) with Wazuh 4.14.4. `4.x`
- 🟡 [SamsonIdowu/DaC](https://github.com/SamsonIdowu/DaC) - GitHub Actions template that version-controls custom rules and decoders, rejects pull requests that reuse an existing rule ID, and deploys merged rulesets to the Wazuh manager over SSH.
- 🟡 [phastier/wazuh](https://github.com/phastier/wazuh) - Decoders and rules for Wazuh. `4.x`
- 🟡 [DShamzaj/wazuh-shadow-ai-detection](https://github.com/DShamzaj/wazuh-shadow-ai-detection) - Rules, an SCA policy, active response and dashboards that detect unauthorized use of AI tools on endpoints. `4.x`
- 🟡 [mjvmsteixeira/wazuh-community-rulesets](https://github.com/mjvmsteixeira/wazuh-community-rulesets) - Registry of community rules and decoders loaded and tested on wazuh-analysisd 4.14.8, with MITRE ATT&CK and SigmaHQ coverage. `4.x`

### Vendor-Specific Rules

Decoders and rulesets for specific devices, appliances, and platforms.

- 🟡 [Fortigate Rules & Decoders](https://github.com/alextibor/wazuh-fortigate-rules-decoders) - Fortigate device monitoring.
- 🟡 [Pi-hole Decoder & Rules](https://github.com/Tomo-9925/wazuh-pi-hole-decoder-and-rules) - Pi-hole DNS sinkhole monitoring and detection.
- 🟡 [Synology DSM (st0rm-cr0w)](https://github.com/st0rm-cr0w/wazuh-synology-dsm-nas-decoder-and-rules) - Synology DSM decoder and rules. `4.x`
- 🟡 [Synology DSM (Tomo-9925)](https://github.com/Tomo-9925/wazuh-synology-dsm-decoder-and-rules) - Alternative Synology DSM decoder implementation.
- 🟡 [Unifi Decoder](https://github.com/EvilForge/wazuh-unifi-decoder) - Ubiquiti Unifi network monitoring.
- 🟡 [ph0tacular/unifi-wazuh](https://github.com/ph0tacular/unifi-wazuh) - Wazuh decoders and rules for UniFi devices. `4.x`
- 🟡 [BeardedTinker/wazuh-homelab-security](https://github.com/BeardedTinker/wazuh-homelab-security) - Practical Wazuh rules and decoders for homelab security (UniFi, Synology DSM, Home Assistant). `4.x`
- 🟡 [H2FSpawn/wazuh-mikrotik-decoder](https://github.com/H2FSpawn/wazuh-mikrotik-decoder) - Wazuh decoders and detection rules for MikroTik RouterOS syslog output. `4.x`
- 🟡 [xArshh/Wazuh-MikroTik-Integration](https://github.com/xArshh/Wazuh-MikroTik-Integration) - MikroTik RouterOS log decoders and security detection rules for Wazuh + Active Response Shell Code. `4.x`
- 🟡 [angolo40/WazuhMikrotik](https://github.com/angolo40/WazuhMikrotik) - Decoders and rules for MikroTik RouterOS logs, including login and logout monitoring. `4.x`
- 🟡 [tread-lightly/KSC_decoders_and_rules_for_Wazuh](https://github.com/tread-lightly/KSC_decoders_and_rules_for_Wazuh) - Decoders and rules for Kaspersky Security Center syslog events.
- 🟡 [k1shlabs/PHP2Shell-Detection-with-Wazuh](https://github.com/k1shlabs/PHP2Shell-Detection-with-Wazuh) - Wazuh detection content for PHP2Shell (CVE-2026-109618 and CVE-2026-109619): 6 rules, 3 decoders, Apache LogFormat and an SCA policy. `4.x`
- 🟡 [captainobvious-sec/wazuh-field-notes](https://github.com/captainobvious-sec/wazuh-field-notes) - Rules, decoders and dashboards for Windows/AD, RHEL-family Linux, Proxmox VE and PBS, and UniFi, tested on Wazuh 4.14. `4.x`
- 🟡 [Halino/Wazuh-Unifi](https://github.com/Halino/Wazuh-Unifi) - Wazuh decoders and rules for UniFi CEF (SIEM export) and device syslog. `4.x`
- 🟡 [evangress/wazuh-unifi-rules](https://github.com/evangress/wazuh-unifi-rules) - Wazuh alert rules for Ubiquiti UniFi CEF syslog: IDS/IPS threats, honeypot, rogue AP, admin logins, config and firewall changes, WAN outages and offline... `4.x` `5.x`

### Detection Modules

- 🟢 [File Integrity Monitoring (FIM)](https://documentation.wazuh.com/current/user-manual/capabilities/file-integrity/index.html) - Detect unauthorized file changes. `5.x`
- 🟢 [Windows Registry Monitoring](https://documentation.wazuh.com/current/user-manual/capabilities/file-integrity/windows-registry-monitoring.html) - FIM configuration for Windows Registry keys and values. `5.x`
- 🟢 [Vulnerability Detection](https://documentation.wazuh.com/current/user-manual/capabilities/vulnerability-detection/index.html) - CVE scanning and assessment. `5.x`
- 🟢 [Vulnerability Detection, How It Works](https://documentation.wazuh.com/current/user-manual/capabilities/vulnerability-detection/how-it-works.html) - How package inventory is matched against the Wazuh CTI vulnerability feed. `5.x`
- 🟢 [Configuration Assessment (SCA)](https://documentation.wazuh.com/current/user-manual/capabilities/sec-config-assessment/index.html) - Compliance validation and hardening. `5.x`
- 🟢 [Malware Detection](https://documentation.wazuh.com/current/user-manual/capabilities/malware-detection/index.html) - ClamAV and YARA integration. `5.x`
- 🟢 [Detecting Malware Using YARA](https://documentation.wazuh.com/current/proof-of-concept-guide/detect-malware-yara-integration.html) - Proof of concept that scans changed files with YARA through FIM and active response. `5.x`
- 🟢 [System Calls Monitoring](https://documentation.wazuh.com/current/user-manual/capabilities/system-calls-monitoring/how-it-works.html) - Linux system call auditing with the Audit system. `5.x`
- 🟢 [System Inventory](https://documentation.wazuh.com/current/user-manual/capabilities/system-inventory/index.html) - Hardware, OS, packages, ports and processes collected from agents. `5.x`
- 🟢 [Osquery](https://documentation.wazuh.com/current/user-manual/capabilities/system-inventory/osquery.html) - Run osquery from the Wazuh agent and collect its results. `5.x`
- 🟢 [Command Monitoring](https://documentation.wazuh.com/current/user-manual/capabilities/command-monitoring/index.html) - Run commands on agents and alert on their output. `5.x`
- 🟢 [Monitoring Docker Events](https://documentation.wazuh.com/current/proof-of-concept-guide/monitoring-docker.html) - Proof of concept for container lifecycle and action monitoring. `5.x`
- 🟢 [Active Response](https://documentation.wazuh.com/current/user-manual/capabilities/active-response/index.html) - Automated threat response. `5.x`
- 🟢 [Custom Active Response Scripts](https://documentation.wazuh.com/current/user-manual/capabilities/active-response/custom-active-response-scripts.html) - Write your own active response scripts. `5.x`

## Integrations

Connect Wazuh with external platforms for alerting, ticketing, threat intelligence, and orchestration.

### Alerting

- 🟢 [Integration with External APIs](https://documentation.wazuh.com/current/user-manual/manager/integration-with-external-apis.html) - Built-in Slack, PagerDuty, Shuffle and custom integrations through the integrator daemon. `5.x`
- 🟢 [Email Alerts](https://documentation.wazuh.com/current/user-manual/manager/alert-management.html) - SMTP alert delivery and email reports. `5.x`
- 🟡 [shivasairaj/sentinelops-real-time-siem-soc](https://github.com/shivasairaj/sentinelops-real-time-siem-soc) - Real-time SIEM & SOC monitoring platform built using Wazuh, Python Flask, Kali Linux, and Telegram alerting for threat detection and incident monitoring. `4.x`
- 🟡 [0xdolan/wazuh-telegram-integration](https://github.com/0xdolan/wazuh-telegram-integration) - Sends Wazuh alerts to Telegram. `4.x`
- 🟡 [0xdolan/wazuh-slack-integration](https://github.com/0xdolan/wazuh-slack-integration) - Sends Wazuh alerts to Slack. `4.x`

### Ticketing

- 🟢 [ServiceNow Integration](https://wazuh.com/blog/integrating-servicenow-with-wazuh/) - REST API and Python script. `4.x`
- 🟡 [Jira Integration](https://www.songer.pro/how-to-send-wazuh-alerts-to-jira/) - Community guide.

### Threat Intelligence

- 🟢 [VirusTotal](https://documentation.wazuh.com/current/user-manual/capabilities/malware-detection/virus-total-integration.html) - File hash enrichment for FIM events. `5.x`
- 🟢 [CDB Lists](https://documentation.wazuh.com/current/user-manual/ruleset/cdb-list.html) - Custom threat intelligence lists. `5.x`
- 🟢 [Blocking a Known Malicious Actor](https://documentation.wazuh.com/current/proof-of-concept-guide/block-malicious-actor-ip-reputation.html) - Proof of concept that blocks IP addresses from a reputation list with a CDB list and active response. `5.x`
- 🟢 [Introducing Wazuh CTI](https://wazuh.com/blog/introducing-wazuh-cti/) - The Wazuh threat intelligence service behind vulnerability detection. `4.x`
- 🟢 [Real-Time Threat Correlation with OpenCTI](https://wazuh.com/blog/real-time-threat-correlation-with-wazuh-and-opencti/) - Matching Wazuh events against OpenCTI indicators. `4.x`
- 🟡 [misje/opencti-wazuh-connector](https://github.com/misje/opencti-wazuh-connector) - OpenCTI connector that searches Wazuh alerts for indicators and creates sightings.
- 🟡 [Lariinz/Alienvault-OTX-Wazuh](https://github.com/Lariinz/Alienvault-OTX-Wazuh) - Integration script that checks alert indicators against AlienVault OTX.
- 🟡 [Q-Feeds/Q-Feeds-Wazuh-Integration](https://github.com/Q-Feeds/Q-Feeds-Wazuh-Integration) - Loads Q-Feeds indicators (IPs, domains, URLs, hashes) into Wazuh CDB lists; needs an API key, the Community package is free. `4.x`

### Cloud Platforms

- 🟢 [Amazon Web Services](https://documentation.wazuh.com/current/cloud-security/amazon/index.html) - CloudTrail, GuardDuty, Security Hub, Macie and Security Lake. `5.x`
- 🟢 [Microsoft Azure](https://documentation.wazuh.com/current/cloud-security/azure/index.html) - Log Analytics, Microsoft Graph and Intune. `5.x`
- 🟢 [Google Cloud](https://documentation.wazuh.com/current/cloud-security/gcp/index.html) - Pub/Sub and Cloud Storage integration. `5.x`
- 🟢 [Microsoft 365](https://documentation.wazuh.com/current/cloud-security/office365/monitoring-office365-activity.html) - Office 365 audit logs through the Management Activity API. `5.x`
- 🟢 [GitHub](https://documentation.wazuh.com/current/cloud-security/github/monitoring-github-activity.html) - Audit logs of GitHub organizations. `5.x`

### SOAR

- 🟡 [Shuffle SOAR](https://shuffler.io/) - Open source SOAR with Wazuh support.
- 🟢 [Wazuh Integration with Shuffle](https://wazuh.com/blog/wazuh-integration-with-shuffle/) - Forwarding selected alerts to Shuffle workflows through the built-in integration. `4.x`
- 🟡 [Automated Threat Detection & Response (Medium)](https://medium.com/@naseefhussain83/automated-threat-detection-response-using-wazuh-shuffle-777bee8370fc) - Wazuh and Shuffle threat response automation.
- 🟡 [socfortress/CoPilot](https://github.com/socfortress/CoPilot) - Open source SOC platform, in beta, that manages Wazuh, Graylog, Velociraptor and Grafana from one interface.

### Custom Integrations

- 🟡 [wazuh2thehive](https://github.com/crow1011/wazuh2thehive) - TheHive case management integration.
- 🟡 [wazuh-opencti](https://github.com/juaromu/wazuh-opencti) - OpenCTI threat intelligence platform.
- 🟡 [wazuh-integrations](https://github.com/maikroservice/wazuh-integrations) - Collection of custom integrations.
- 🟡 [Prometheus Exporter](https://github.com/pyToshka/wazuh-prometheus-exporter) - Prometheus metrics and monitoring.
- 🟡 [Sophos-Wazuh-SOC](https://github.com/JoernSchoenyan/Sophos-Wazuh-SOC) - Sophos firewall and endpoint integration for SOC operations.
- 🟡 [Telegram Alerting](https://github.com/bayusky/wazuh-telegram) - Telegram notification script.
- 🟡 [Custom Telegram](https://github.com/eugenehr/wazuh-custom-telegram) - Advanced Telegram alert formatting.
- 🟡 [wazuh-nmap](https://github.com/juaromu/wazuh-nmap) - Nmap network scan integration.
- 🟡 [lex-org/wazuh-tenant-orchestrator](https://github.com/lex-org/wazuh-tenant-orchestrator) - Automated multi-tenant provisioning for Wazuh SIEM.
- 🟡 [initiativa/wazuh](https://github.com/initiativa/wazuh) - GLPI plugin to integrate Wazuh.
- 🟢 [Network IDS Integration](https://documentation.wazuh.com/current/proof-of-concept-guide/integrate-network-ids-suricata.html) - Proof of concept that collects Suricata alerts through the Wazuh agent. `5.x`
- 🟡 [Haralishev77/wazuh_findings_exporter](https://github.com/Haralishev77/wazuh_findings_exporter) - Python package that exports the vulnerability findings of an agent group, with agent IP and hostname, from the Wazuh indexer. `4.x`
- 🟡 [YoussefCherkaoui/wazuh-dora-dashboard](https://github.com/YoussefCherkaoui/wazuh-dora-dashboard) - DORA technical evidence dashboard for Wazuh. `4.x`

## Architecture & Performance

Scaling, clustering and tuning of the central components.

- 🟢 [Wazuh Server Cluster](https://documentation.wazuh.com/current/user-manual/wazuh-server-cluster/index.html) - Master and worker nodes, synchronization and agent distribution. `5.x`
- 🟢 [Load Balancers](https://documentation.wazuh.com/current/user-manual/wazuh-server-cluster/load-balancers.html) - Spreading agent connections across cluster nodes. `5.x`
- 🟢 [cluster_control](https://documentation.wazuh.com/current/user-manual/reference/tools/cluster-control.html) - Command line tool to inspect cluster nodes, agents and synchronization. `5.x`
- 🟢 [Wazuh Indexer Tuning](https://documentation.wazuh.com/current/user-manual/wazuh-indexer/wazuh-indexer-tuning.html) - Memory, shards and replicas for the indexer. `5.x`
- 🟢 [Index Lifecycle Management](https://documentation.wazuh.com/current/user-manual/wazuh-indexer-cluster/index-lifecycle-management.html) - Retention and rollover policies for alert indices. `5.x`

## Hardening

Securing Wazuh itself and using it to harden endpoints.

- 🟢 [Securing the Wazuh Server API](https://documentation.wazuh.com/current/user-manual/api/securing-api.html) - Credentials, certificates and access settings for the server API. `5.x`
- 🟢 [Securing the Wazuh Indexer API](https://documentation.wazuh.com/current/user-manual/indexer-api/securing-indexer-api.html) - Users, passwords and access control for the indexer API. `5.x`
- 🟢 [Automating Linux Endpoint Hardening](https://wazuh.com/blog/automating-linux-endpoint-hardening-with-wazuh/) - CIS benchmark checks with SCA and scripted remediation on Linux. `4.x`
- 🟢 [Automating Windows Endpoint Hardening](https://wazuh.com/blog/automating-windows-endpoint-hardening-with-wazuh/) - CIS benchmark checks with SCA and scripted remediation on Windows. `4.x`

## Maintenance

### Backup & Restore

- 🟢 [Creating a Backup of Central Components](https://documentation.wazuh.com/current/migration-guide/creating/wazuh-central-components.html) - Official guide: directories to back up (`/etc/wazuh-indexer/`, `/var/ossec/etc/`, certificates) using `rsync` and `tar`. `5.x`
- 🟢 [Restoring Central Components](https://documentation.wazuh.com/current/migration-guide/restoring/wazuh-central-components.html) - Step-by-step restore for single node and multi-node cluster. `5.x`
- 🟢 [Index Backup Management](https://wazuh.com/blog/index-backup-management/) - Elasticsearch snapshots of Wazuh indices to a filesystem or S3 repository, for the Elastic Stack and Open Distro (2020, Wazuh 3.13). `3.x`
- 🟡 [Snapshot and Restore, Practical Guide](https://sobanmalikk.medium.com/snapshot-and-restore-configuration-in-wazuh-addb9ac3180e) - `path.repo` configuration, snapshots via CLI and Dashboard UI, cron automation.

### Upgrade & Migration

- 🟢 [Migrating Wazuh Indices](https://documentation.wazuh.com/current/user-manual/wazuh-indexer/migrating-wazuh-indices.html) - Moving alert indices to another indexer cluster. `5.x`
- 🟢 [Upgrade Troubleshooting](https://documentation.wazuh.com/current/upgrade-guide/troubleshooting.html) - Known problems during upgrades and how to fix them. `5.x`

The Wazuh Versions section has the 4.x upgrade guide and the 4.x to 5.0 migration script.

### Troubleshooting

- 🟢 [Wazuh Dashboard Troubleshooting](https://documentation.wazuh.com/current/user-manual/wazuh-dashboard/troubleshooting.html) - Common dashboard errors and their causes. `5.x`
- 🟢 [verify-agent-conf](https://documentation.wazuh.com/current/user-manual/reference/tools/verify-agent-conf.html) - Validate centralized `agent.conf` files before agents pull them. `5.x`

### Known Issues

#### Services Fail to Start After Reboot on Debian/Ubuntu

A well-known issue on all-in-one installations: Wazuh services (`wazuh-indexer`, `wazuh-manager`, `wazuh-dashboard`) have no `After=` dependencies in their systemd units, causing race conditions on boot. Symptoms: dashboard returns "server is not ready yet", indexer enters `failed` state, or manager fails due to a missing PID file.

- 🟡 [wazuh-indexer #201](https://github.com/wazuh/wazuh-indexer/issues/201) - Indexer fails after reboot: missing `/var/log/wazuh-indexer/gc.log` directory. `4.x`
- 🟡 [wazuh-packages #1962](https://github.com/wazuh/wazuh-packages/issues/1962) - Indexer enters `failed` state on reboot (v4.4.0+). `4.x`
- 🟡 [wazuh/wazuh #31037](https://github.com/wazuh/wazuh/issues/31037) - `Permission denied` on GC log at JVM startup. `4.x`

**Workaround**: create a systemd override to enforce startup order:

```ini
# /etc/systemd/system/wazuh-manager.service.d/override.conf
[Unit]
After=wazuh-indexer.service network-online.target
```

```ini
# /etc/systemd/system/wazuh-dashboard.service.d/override.conf
[Unit]
After=wazuh-indexer.service network-online.target
```

Then reload: `systemctl daemon-reload`. If the indexer still needs extra time to initialize, add `ExecStartPre=/bin/sleep 15` to the dashboard override.

## Tools & Utilities

### Utilities

- 🟡 [Wazuh Tools](https://github.com/branchnetconsulting/wazuh-tools) - Collection of operational utility scripts.
- 🟡 [Wazuh Auto-Generator](https://github.com/21Yeet21/wazuh-auto-generator) - Generate decoders and rules from raw log samples using deterministic pattern analysis, with bulk log analysis and in-app field extraction simulation.
- 🟡 [BeardedTinker/ha-wazuh-agent-addon](https://github.com/BeardedTinker/ha-wazuh-agent-addon) - Home Assistant Add-on running Wazuh Agent for shipping HA logs to Wazuh Manager. `4.x`
- 🟡 [autonubil/go-wazuh](https://github.com/autonubil/go-wazuh) - Go client for the Wazuh REST API. `4.x`
- 🟡 [mrtc0/wazuh-ruby-client](https://github.com/mrtc0/wazuh-ruby-client) - Wazuh API client for Ruby. `3.x`
- 🟡 [zbalkan/rulevis](https://github.com/zbalkan/rulevis) - Renders a Wazuh ruleset as an interactive force-directed graph. `4.x`
- 🟡 [zbalkan/wazuhevtx](https://github.com/zbalkan/wazuhevtx) - A Python tool that parses EVTX files and converts them into JSON formatted logs mimicking Wazuh agent behavior in version 4.x. `4.x`
- 🟡 [xrisbarney/Wazuh-alert-manager](https://github.com/xrisbarney/Wazuh-alert-manager) - Wazuh dashboard plugin that adds alert triage (status, assignee, comments), case management with evidence tracking and attack-path graphs, automation rules and reporting on top of Wazuh 4.12 to 4.14, keeping the native alert indices read-only. `4.x`
- 🟢 [wazuh-dashboard-plugins](https://github.com/wazuh/wazuh-dashboard-plugins) - Source of the Wazuh plugins for the Wazuh dashboard. `4.x` `5.x`
- 🟡 [k1shlabs/WAZUH-Process-Tree-Viewer](https://github.com/k1shlabs/WAZUH-Process-Tree-Viewer) - Builds interactive process tree graphs from Windows process creation events (Event ID 4688 and Sysmon) collected by Wazuh. `4.x`
- 🟡 [MaximeWewer/wazuh-prometheus-exporter](https://github.com/MaximeWewer/wazuh-prometheus-exporter) - Prometheus exporter for manager, cluster and agent metrics from the Wazuh API, with a Helm chart and Grafana dashboards.
- 🟡 [armanfeyzi/grafana-wazuh-data-source](https://github.com/armanfeyzi/grafana-wazuh-data-source) - Grafana data source for alerts, vulnerabilities, FIM, SCA and agents through the manager API and the indexer, with bundled dashboards. `4.x`

### AI & MCP

- 🟡 [MCP Server Wazuh](https://github.com/gbrigandi/mcp-server-wazuh) - Model Context Protocol server for Wazuh. `4.x`
- 🟡 [Wazuh MCP Server](https://github.com/alokemajumder/Wazuh-MCP-Server) - Alternative MCP implementation. `4.x`
- 🟡 [zhadyz/AI_SOC](https://github.com/zhadyz/AI_SOC) - Open-source AI-augmented Security Operations Center using LLMs + Multi-Agent Orchestration | Foundation-Sec-8B | Wazuh | TheHive | RAG. `4.x`
- 🟡 [INFOKOM-KI/Wazuh-MCP-Server](https://github.com/INFOKOM-KI/Wazuh-MCP-Server) - MCP server for SOC automation with Wazuh.
- 🟡 [socfortress/wazuh-mcp-server](https://github.com/socfortress/wazuh-mcp-server) - MCP server for the Wazuh manager API.
- 🟡 [soctalk/soctalk](https://github.com/soctalk/soctalk) - AI-powered multi-tenant SOC automation agent using LangGraph with Wazuh, Cortex, TheHive & MISP integration. `4.x`
- 🟡 [alokemajumder/Wazuh-Autopilot](https://github.com/alokemajumder/Wazuh-Autopilot) - Agentic SOC for Wazuh built on Strands Agents that triages, investigates and plans response through the Wazuh MCP server. `4.x`
- 🟡 [octopus237/Agentic-AI](https://github.com/octopus237/Agentic-AI) - An Agentic AI with correlation capabilities for Wazuh SIEM XDR deployment.
- 🟡 [Sbharadwaj05/sb-siem-mcp](https://github.com/Sbharadwaj05/sb-siem-mcp) - MCP server that connects LLMs to Wazuh for natural language threat hunting, alert analysis and compliance checks. `4.x` `5.x`
- 🟡 [escoffier-labs/wazuh-mcp](https://github.com/escoffier-labs/wazuh-mcp) - Read-only CLI and MCP server that brings Wazuh alerts, agents, vulnerabilities and rules into an AI client. `4.x`
- 🟡 [xezpeleta/wazuh-skill](https://github.com/xezpeleta/wazuh-skill) - Agent Skill for operating Wazuh: agents, rules & decoders (4.x/5.x), alert investigation, dashboards, agent.conf/FIM/SCA. `4.x` `5.x`

## Compliance

Map Wazuh capabilities to regulatory frameworks.

- 🟢 [PCI-DSS](https://documentation.wazuh.com/current/compliance/pci-dss/index.html) - Payment Card Industry Data Security Standard. `5.x`
- 🟢 [GDPR](https://documentation.wazuh.com/current/compliance/gdpr/index.html) - EU data protection regulation. `5.x`
- 🟢 [NIS-2](https://wazuh.com/blog/ensuring-nis2-compliance-with-wazuh/) - EU directive on the security of network and information systems. `4.x`
- 🟢 [ISO 27001](https://documentation.wazuh.com/current/compliance/index.html) - Information security management standard. `5.x`
- 🟢 [HIPAA](https://documentation.wazuh.com/current/compliance/hipaa/index.html) - Healthcare data protection. `5.x`
- 🟢 [NIST 800-53](https://documentation.wazuh.com/current/compliance/nist/index.html) - Federal security controls. `5.x`
- 🟢 [TSC (SOC 2)](https://documentation.wazuh.com/current/compliance/tsc/index.html) - Trust Services Criteria. `5.x`
- 🟢 [Creating Custom SCA Policies](https://documentation.wazuh.com/current/user-manual/capabilities/sec-config-assessment/creating-custom-policies.html) - Writing your own configuration checks in the SCA policy format. `5.x`
- 🟢 [Monitoring Execution of Malicious Commands](https://documentation.wazuh.com/current/proof-of-concept-guide/audit-commands-run-by-user.html) - Proof of concept that audits commands run by users on Linux endpoints. `5.x`

## Training & Certification

- 🟢 [Official Training Courses](https://wazuh.com/services/training-courses/) - Authorized courses from the Wazuh team.
- 🟢 [YouTube Channel](https://www.youtube.com/@wazuh) - Official video guides and webinars.
- 🟡 [Udemy - Complete Wazuh Course](https://www.udemy.com/course/complete-wazuh-course/) - Beginner to advanced.
- 🟡 [initMAX - Wazuh Training](https://www.initmax.com/wazuh-training/) - Certified Wazuh Professional credential.
- 🟡 [PacktPublishing/Security-Monitoring-using-Wazuh](https://github.com/PacktPublishing/Security-Monitoring-using-Wazuh) - Security Monitoring using Wazuh, published by Packt.

## Guides & Tutorials

Community-contributed guides for specific use cases and advanced configurations.

### Blogs

- 🟡 [Wazuh.blog](https://wazuh.blog/) - Independent blog about Wazuh in Polish and English: deployments, configuration, rules and threat detection, written against vendor documentation ([English version](https://wazuh.blog/en/)).

### AI & LLM Integration

- 🟡 [Local Ollama in the Wazuh Dashboard](https://blog.pytoshka.me/en/post/local-ollama-in-the-wazuh-dashboard-for-llm-powered-insights/) - LLM-powered alert insights using a local Ollama instance embedded in the Wazuh Dashboard. `4.x`
- 🟡 [Wazuh + AWS Bedrock + MCP (Part 1)](https://blog.pytoshka.me/en/post/wazuh-aws-bedrock-mcp-part-1/) - Integrating Wazuh with AWS Bedrock and Model Context Protocol for AI-driven security analysis. `4.x`
- 🟡 [Wazuh + AWS Bedrock + MCP (Part 2)](https://blog.pytoshka.me/en/post/wazuh-aws-bedrock-mcp-part-2/) - Advanced configuration and use cases for Wazuh + AWS Bedrock + MCP integration. `4.x`
- 🟢 [Leveraging LLMs for Alert Enrichment](https://documentation.wazuh.com/current/proof-of-concept-guide/leveraging-llms-for-alert-enrichment.html) - Official proof of concept that adds LLM-generated context to alerts. `5.x`

### Detection & Response

- 🟡 [SOAR Flow Guide](https://github.com/malwarekid/SOAR-Flow) - SOAR orchestration and automation patterns. `4.x`
- 🟡 [Bruteforce Detection Guide](https://github.com/hasanaijaz/Wazuh-SIEM-Bruteforce-Detection) - Detecting and responding to brute force attacks.
- 🟡 [Ahmed-Emad-Nasr/Malware-Analysis-and-Prevention-Strategy](https://github.com/Ahmed-Emad-Nasr/Malware-Analysis-and-Prevention-Strategy) - Malware Analysis and Prevention Strategy (Wazuh SIEM, VirusTotal, Static and Dynamic Malware Analysis).
- 🟡 [AbstractionsLab/idps-escape](https://github.com/AbstractionsLab/idps-escape) - IDPS-ESCAPE: Intrusion Detection and Prevention System - Enhanced Security through a Cooperative Anomaly Prediction Engine. `4.x`
- 🟡 [k1shlabs/Detect-Quartet-of-Linux-local-root-vulns-with-Wazuh](https://github.com/k1shlabs/Detect-Quartet-of-Linux-local-root-vulns-with-Wazuh) - Detect a Quartet of Linux Local Root Vulnerabilities with Wazuh 4.14.8: DirtyAH6, PPPoEject, TUNderflow, and DiagSpill. `4.x`
- 🟡 [k1shlabs/wazuh-fim-adh](https://github.com/k1shlabs/wazuh-fim-adh) - Handbook on Wazuh file integrity monitoring for Windows and Linux: whodata, audit subsystem pitfalls and lab-validated correlation rules. `4.x`
- 🟢 [Detecting common Linux impact techniques with Wazuh](https://wazuh.com/blog/detecting-common-linux-impact-techniques-with-wazuh/) - Auditd and custom rules that detect data destruction, service stop, inhibited recovery, shutdown, disk wipe and account access removal on Linux. `4.x`
- 🟢 [Detecting APT repository tampering on Ubuntu with Wazuh](https://wazuh.com/blog/detecting-apt-repository-tampering-on-ubuntu-with-wazuh/) - SCA checks and file integrity monitoring that catch unexpected repositories, signing key changes, weakened verification and failed APT updates. `4.x`
- 🟢 [Detecting threats in an air-gapped environment with Wazuh](https://wazuh.com/blog/detecting-threats-in-an-air-gapped-environment-with-wazuh/) - Offline deployment that detects vulnerable software, unauthorized USB storage, malware in transferred files and network interface changes. `4.x`
- 🟢 [Detecting BYOVD attacks on Windows endpoints with Wazuh](https://wazuh.com/blog/detecting-byovd-attacks-on-windows-endpoints-with-wazuh/) - Shows how to detect BYOVD activity on Windows endpoints with Wazuh. `4.x`

### Labs

Home labs and SOC lab builds with Wazuh.

- 🟡 [0xMR007/Lab4PurpleSec](https://github.com/0xMR007/Lab4PurpleSec) - Purple team homelab with a vulnerable Active Directory (GOAD), a Docker web DMZ, pfSense and Suricata.
- 🟡 [AJahmadcyber/homelab-mdr](https://github.com/AJahmadcyber/homelab-mdr) - Open-source MDR home lab - Wazuh, TheHive, Cortex, n8n, pfSense+Suricata. Portfolio project mapped to MITRE ATT&CK. `4.x`
- 🟡 [M-med/Active-Directory-Simulation-Attack-](https://github.com/M-med/Active-Directory-Simulation-Attack-) - Purple team lab simulating Active Directory attacks (Kerberoasting, BloodHound, lateral movement) and the matching hardening. `4.x`
- 🟡 [ChiefGyk3D/siem-docker-stack](https://github.com/ChiefGyk3D/siem-docker-stack) - Dockerized SIEM stack with hot/warm tiering: OpenSearch, Logstash, Grafana, Wazuh, Prometheus, InfluxDB and syslog-ng. `4.x`
- 🟡 [Ahmed-Emad-Nasr/SOC-Environment](https://github.com/Ahmed-Emad-Nasr/SOC-Environment) - SOC lab with Wazuh SIEM and EDR, Suricata, OpenSearch indexer, YARA, Sysmon, Atomic Red Team and VirusTotal.
- 🟡 [HK101-cyber/soc-home-lab](https://github.com/HK101-cyber/soc-home-lab) - SOC home lab with ELK, Splunk and Wazuh: detection rules, threat hunting, attack simulations and dashboards.
- 🟡 [UsmanPrime/Wazuh-Setup](https://github.com/UsmanPrime/Wazuh-Setup) - Step-by-step Wazuh home lab from the official OVA, including hypervisor networking and tuning for low-RAM systems.
- 🟡 [p3nix/malware-hub-honeynet](https://github.com/p3nix/malware-hub-honeynet) - Internet-facing honeynet: T-Pot, Wazuh, Zeek/Suricata, Telegram + VirusTotal alerting and a sandboxed malware pipeline into a REMnux vault. `4.x`
- 🟡 [Zep11/Home-SOC-Lab-Wazuh](https://github.com/Zep11/Home-SOC-Lab-Wazuh) - Home SOC lab for detection engineering, log analysis and threat hunting with Wazuh, Sysmon and MITRE ATT&CK.
- 🟡 [tofan0810/Wazuh-SOC-lab](https://github.com/tofan0810/Wazuh-SOC-lab) - SOC and SOAR lab with Wazuh 4.14, Suricata, Sysmon, n8n, Telegram ChatOps and Jira Cloud. `4.x`
- 🟡 [pho5nix/Red-Threat-Redemption-SIEM](https://github.com/pho5nix/Red-Threat-Redemption-SIEM) - Debian 13 SIEM build with Elasticsearch, Kibana, Filebeat, Vector, Wazuh manager, Zeek and pfSense/Suricata integration. `4.x`
- 🟡 [manishrawat21/soc-automation-lab](https://github.com/manishrawat21/soc-automation-lab) - Documented SOC automation workflow using Wazuh, N8N, Caldera, and Velociraptor.
- 🟡 [Francis206/wazuh-ai-soc-azure](https://github.com/Francis206/wazuh-ai-soc-azure) - SOC lab on Azure that pairs Wazuh with fine-tuned LLMs for alert triage. `4.x`
- 🟡 [escoffier-labs/soc-stack](https://github.com/escoffier-labs/soc-stack) - One-command installer for a self-hosted SOC lab on Proxmox with Wazuh, TheHive, Cortex, MISP, Zeek, Suricata and MCP servers. `4.x`

### General

- 🟡 [Wazuh Complete Guide](https://github.com/Esther7171/Wazuh-SOC-Lab) - Comprehensive Wazuh setup and configuration guide. `4.x`
- 🟢 [Monitoring Kubernetes network traffic with Wazuh and Cilium](https://wazuh.com/blog/monitoring-kubernetes-network-traffic-with-wazuh-and-cilium/) - Shows how to configure Hubble to export flow records and use Wazuh to monitor Kubernetes network traffic. `4.x`

## Wazuh Ambassadors

Practitioners recognized by Wazuh for publishing guides, tools, videos and talks.

- 🟢 [Ambassadors Program](https://wazuh.com/ambassadors-program/) - Program levels, benefits and application form.
- 🟢 [Find Your Ambassador](https://wazuh.com/ambassadors-program/find-your-ambassador/) - Directory of ambassadors by country, skills and availability.
- 🟢 [Ambassadors Newsroom](https://wazuh.com/newsroom/source/ambassadors/) - Every article, video and LinkedIn post published by ambassadors.
- [Ambassador Activities Guide](https://github.com/adampielak/awesome-wazuh/blob/main/docs/ambassador.md) - Content creation, speaking, training and partnerships.

### Ambassador Blogs

Blogs and Medium profiles of ambassadors, rebuilt daily from the newsroom, plus ambassadors whose blogs are not featured there. Posts published only on LinkedIn or YouTube are linked from the newsroom above.

<!-- ambassadors:begin -->
- [Abdelmlak Said](https://medium.com/@abdelmlaksaid) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Adam Pielak](https://wazuh.blog/en/about/) - Blog at wazuh.blog, in Polish and English.
- [Aditya Jaishi](https://medium.com/@jaishiaditya2000) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Ahmed Abbes](https://medium.com/@ahmedabbes832) - Medium profile, 4 articles featured in the Wazuh Ambassadors newsroom.
- [Ahmed Abdelrazek](https://medium.com/@ahmed.abdelrazek.1) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Albin Haliti](https://medium.com/@albinhaliti6) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Anmol Vats](https://medium.com/@anmolvats220703) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Arasy Dafa Sulistya Kurniawan](https://medium.com/@arasydafa) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Aravind Raja](https://medium.com/@aravindraja150) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Arbnor Mustafa](https://blog.sentry.security/) - Blog at blog.sentry.security, 1 article featured in the Wazuh Ambassadors newsroom.
- [Arbnor Mustafa](https://medium.com/@arbnormustafa) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Baptiste Leterrier](https://ghost.baptiste-leterrier.com/) - Blog at ghost.baptiste-leterrier.com, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Bayu Sangkaya](https://medium.com/@bayusangkaya) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Benyamin Mahdikhani](https://medium.com/@benyaminmahdikhany) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Bruno Castel](https://medium.com/@bcastel) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Candra Utama](https://medium.com/@utama.candra) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Chinaza Obidike](https://medium.com/@chinazaObidike) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Christian Vega](https://chr1sv3g4.substack.com/) - Blog at chr1sv3g4.substack.com, 1 article featured in the Wazuh Ambassadors newsroom.
- [Daniel Oseghale](https://medium.com/@daniel_25366) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Daniel Stanislowsky](https://clockworkcomputerip.blogspot.com/) - Blog at clockworkcomputerip.blogspot.com, 15 articles featured in the Wazuh Ambassadors newsroom.
- [Denis Rendler](https://root-security.eu/) - Blog at root-security.eu, 1 article featured in the Wazuh Ambassadors newsroom.
- [Dileep Kumar Chokkapu](https://medium.com/@dileepkumarchokkapu) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Dominik Sigl](https://isecng.de/) - Blog at isecng.de, 4 articles featured in the Wazuh Ambassadors newsroom.
- [Dzidula Gati](https://medium.com/@dzidulajubilee) - Medium profile, 4 articles featured in the Wazuh Ambassadors newsroom.
- [Edison Bujupi](https://medium.com/@ebujupi17) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Efam Harris](https://medium.com/@efamharris) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Ekangwo Hernadez Ebolo](https://medium.com/@hsmiley) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Emmanuel Bama](https://emmanuelbama.net/) - Blog at emmanuelbama.net, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Emmanuel Bama](https://idiaware.net/) - Blog at idiaware.net, 5 articles featured in the Wazuh Ambassadors newsroom.
- [Enes Ismaili](https://medium.com/@enes.ismaili) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Enitan Ogungbade](https://medium.com/@ogungbadeenitan) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Enzo Manzanares](https://medium.com/@enzo.manzanares) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Farhan Memon](https://guardiangaze.com/) - Blog at guardiangaze.com, 1 article featured in the Wazuh Ambassadors newsroom.
- [Farjaal Ahmad](https://medium.com/@farjaalahmad) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Faruq Aremu](https://medium.com/@farukadewale) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Federico Fantini](https://blog.federicofantini.net/) - Blog at blog.federicofantini.net, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Fellipe Morgado](https://medium.com/@fellipemorgado001) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Francisco Agballog](https://medium.com/@francisAg) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Furkan Çağlar Çelik](https://caglar-celik.com/) - Blog at caglar-celik.com, 1 article featured in the Wazuh Ambassadors newsroom.
- [Hafiz Javid](https://trustscan.dev/) - Blog at trustscan.dev, 1 article featured in the Wazuh Ambassadors newsroom.
- [Hafiz Javid](https://wazuh.blogspot.com/) - Blog at wazuh.blogspot.com, 1 article featured in the Wazuh Ambassadors newsroom.
- [Hamza Jameel](https://medium.com/@dev.hamzaj) - Medium profile, 5 articles featured in the Wazuh Ambassadors newsroom.
- [Hazem Mohammed](https://medium.com/@hmohamed200) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Ikem Michael](https://medium.com/@ikem.michael1000) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Imtiaz Rahman](https://imtiazrahman.com/) - Blog at imtiazrahman.com, 1 article featured in the Wazuh Ambassadors newsroom.
- [Ined Cardinot](https://medium.com/@inescgcardinot) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Ismael Barrantes](https://medium.com/@ismapersonal97) - Medium profile, 6 articles featured in the Wazuh Ambassadors newsroom.
- [Ismail Hakim](https://medium.com/@ismail-hakim) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [James Nyamu](https://medium.com/@washira09) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Jędrzej Boguszyński](https://jedrzejboguszynski.pl/) - Blog at jedrzejboguszynski.pl, 9 articles featured in the Wazuh Ambassadors newsroom.
- [Joel Yang](https://medium.com/@yzw.joe) - Medium profile, 4 articles featured in the Wazuh Ambassadors newsroom.
- [John Lee](https://medium.com/@johnsunglee) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Jonathan Daniels](https://medium.com/@masjter) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Jose Raeiro](https://joseraeiro.github.io/) - Blog at joseraeiro.github.io, 1 article featured in the Wazuh Ambassadors newsroom.
- [Juan Matthews Rebello Santos](https://juanmathewsrebellosantos.com/) - Blog at juanmathewsrebellosantos.com, 1 article featured in the Wazuh Ambassadors newsroom.
- [Karan Khatri](https://karankessy.github.io/) - Blog at karankessy.github.io, 1 article featured in the Wazuh Ambassadors newsroom.
- [Karan Khatri Regmi](https://karanregmi.com.np/) - Blog at karanregmi.com.np, 1 article featured in the Wazuh Ambassadors newsroom.
- [Kat Fitzgerald](https://sashatheflamingo.xyz/) - Blog at sashatheflamingo.xyz, 1 article featured in the Wazuh Ambassadors newsroom.
- [Kevin Branch](https://bluewolfninja.com/) - Blog at bluewolfninja.com, 8 articles featured in the Wazuh Ambassadors newsroom.
- [Killian Prin-Abeil](https://aukfood.fr/) - Blog at aukfood.fr, 5 articles featured in the Wazuh Ambassadors newsroom.
- [Kislley Rodrigues](https://medium.com/@m0us3r) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Leandro Fernandes Correia](https://medium.com/@leo-correia) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Ludovic Gildas Doamba](https://medium.com/@ludovic.doamba) - Medium profile, 5 articles featured in the Wazuh Ambassadors newsroom.
- [Luis López](https://medium.com/@networkingenier) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Luis López](https://medium.com/@llopez870407) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Marco Teixeira](https://medium.com/@mjvmst) - Medium profile, 5 articles featured in the Wazuh Ambassadors newsroom.
- [Maryam Liaqat](https://medium.com/@maryamliaqat4583) - Medium profile, 9 articles featured in the Wazuh Ambassadors newsroom.
- [Mattias Hemmingsson](https://lifeandshell.com/) - Blog at lifeandshell.com, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Mércio Manjor](https://medium.com/@mercio.manjor) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Michael Muenz](https://wazuh-blog.max-it.de/) - Blog at wazuh-blog.max-it.de, 15 articles featured in the Wazuh Ambassadors newsroom.
- [Michał Bednarczyk](https://medium.com/@michb2000.mb) - Medium profile, 10 articles featured in the Wazuh Ambassadors newsroom.
- [Michelle G. Roblero](https://roblero-consulting.gitbook.io/) - Blog at roblero-consulting.gitbook.io, 1 article featured in the Wazuh Ambassadors newsroom.
- [Mohammed Abbood](https://medium.com/@pash.sec) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Muhammad Ahmed](https://medium.com/@mirzaahmedmughal85) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Muhammad Akmalul Hakim Samsuri](https://medium.com/@akimakmal88) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Muhammad Ali](https://medium.com/@alijan262000) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Muhammad Jawwad](https://medium.com/@muhammadjawwadsiddiquii) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Muhammad Moiz Uddin Rafay](https://medium.com/@moizuddinrafay) - Medium profile, 13 articles featured in the Wazuh Ambassadors newsroom.
- [Muhammad Shoaib Shafqat](https://medium.com/@mshoaibshafqat2) - Medium profile, 4 articles featured in the Wazuh Ambassadors newsroom.
- [Muhammad Usman](https://medium.com/@usmannazir5503) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Mulayam Yadav](https://certbar.com/) - Blog at certbar.com, 4 articles featured in the Wazuh Ambassadors newsroom.
- [Muneer Baig](https://medium.com/@muneer.baig) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Nadim Saliby](https://blog.nadimjsaliby.com/) - Blog at blog.nadimjsaliby.com, 4 articles featured in the Wazuh Ambassadors newsroom.
- [Oliver Roca](https://alistoir.com/) - Blog at alistoir.com, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Phong Xuan](https://news.fmisec.com/) - Blog at news.fmisec.com, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Raj Vira](https://medium.com/@raj.vira2112) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Raphael Tchonkoteu](https://medium.com/@tchonkoteur20) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Raphooko Phooko](https://medium.com/@raphooko_3) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Rizky Sandy](https://medium.com/@r-sandy) - Medium profile, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Rodrigo Pereira](https://medium.com/@rodrigosec) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Rupesh Kumar Sharma](https://medium.com/@rupesharma203) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Ryad Serkouh](https://medium.com/@serkouhryad) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Saif Ullah](https://medium.com/@saifsocx) - Medium profile, 7 articles featured in the Wazuh Ambassadors newsroom.
- [Sipho Kao](https://medium.com/@kaosipho1) - Medium profile, 5 articles featured in the Wazuh Ambassadors newsroom.
- [Soban Malik](https://medium.com/@sobanmalikk) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Stephan Wenderlich](https://gray-hat-it-security-consulting.de/) - Blog at gray-hat-it-security-consulting.de, 8 articles featured in the Wazuh Ambassadors newsroom.
- [Suvadip Ghosh](https://medium.com/@ghoshsuvadip02) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Syed Golam Abid](https://docs.alsechemist.com/) - Blog at docs.alsechemist.com, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Syed Jawad Ali Shah](https://medium.com/@syedjawad07) - Medium profile, 15 articles featured in the Wazuh Ambassadors newsroom.
- [Thierry Rolland](https://medium.com/@thierrymballa) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Vigan Bytyqi](https://samsploit1.github.io/) - Blog at samsploit1.github.io, 3 articles featured in the Wazuh Ambassadors newsroom.
- [Vigan Bytyqi](https://medium.com/@samsploit) - Medium profile, 2 articles featured in the Wazuh Ambassadors newsroom.
- [Vladimir Jerbić](https://medium.com/@vjerbic) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Wendell Nyarko](https://medium.com/@wendell916) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Wenupa De Silva](https://medium.com/@Wen19z) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Wilklins Nyatteng](https://medium.com/@wilklins) - Medium profile, 5 articles featured in the Wazuh Ambassadors newsroom.
- [William Weber](https://medium.com/@wweber993) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Xavier Martens](https://xameco.be/) - Blog at xameco.be, 1 article featured in the Wazuh Ambassadors newsroom.
- [Yannick Siewe](https://medium.com/@yannicksiewe) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Yash Patel](https://medium.com/@yashpateld22d) - Medium profile, 6 articles featured in the Wazuh Ambassadors newsroom.
- [Yazin Alhamdi](https://libyacloud.ly/) - Blog at libyacloud.ly, 1 article featured in the Wazuh Ambassadors newsroom.
- [Yunus Emre ÇOBAN](https://medium.com/@yunusmrcoban) - Medium profile, 1 article featured in the Wazuh Ambassadors newsroom.
- [Yuriy Medvedev](https://blog.pytoshka.me/) - Blog at blog.pytoshka.me, 6 articles featured in the Wazuh Ambassadors newsroom.
- [Zafer Balkan](https://zaferbalkan.com/) - Blog at zaferbalkan.com, 13 articles featured in the Wazuh Ambassadors newsroom.
<!-- ambassadors:end -->

## Community

- 🟢 [Wazuh Community](https://wazuh.com/community/) - Slack workspace, mailing list and forums.
- 🟢 [GitHub Discussions](https://github.com/wazuh/wazuh/discussions) - Q&A and feature requests.
- 🟢 [GitHub Organization](https://github.com/wazuh) - Source code of all Wazuh components.
- 🟢 [Professional Support](https://wazuh.com/services/professional-support/) - SLA-backed support services.

## Examples

This repository includes deployment templates and examples:

- [Docker Compose](https://github.com/adampielak/awesome-wazuh/tree/main/examples/docker-compose) - Single and multi-node setups.
- [Terraform](https://github.com/adampielak/awesome-wazuh/tree/main/examples/terraform) - Infrastructure-as-code templates (OpenTofu compatible).
- [Ansible](https://github.com/adampielak/awesome-wazuh/tree/main/examples/ansible) - Multi-host playbooks.

## Contributing

Suggestions are welcome. Read the [contribution guidelines](CONTRIBUTING.md) first, then open a pull request or an [issue](https://github.com/adampielak/awesome-wazuh/issues). Entries that should not be added by the daily update go to [`data/excluded.txt`](data/excluded.txt).

Maintained by Adam Pielak ([@adampielak](https://github.com/adampielak), <tick@wazuh.blog>).

## Footnotes

- 🟢 = official Wazuh resource, 🟡 = community resource.
- Version tags: `4.x`, `5.x` or `3.x` (end of life) mark the Wazuh major versions a resource names or is pinned to; a major without a stable release is tagged `5.x pre-release`. Tags are set daily from [data/versions.json](data/versions.json) and the [wazuh/wazuh releases](https://github.com/wazuh/wazuh/releases), so they change on their own when a version reaches general availability. Tags on community repositories come from the versions their README or files name and are not a compatibility guarantee. An entry without a tag is not tied to one version, or its version is not confirmed: see the [version pages](versions/).
- Repositories that were archived or deleted are moved to [ARCHIVED.md](ARCHIVED.md).
- This list is a fork of [TTlab-Research/awesome-wazuh](https://github.com/TTlab-Research/awesome-wazuh), started by Franco Tampieri ([TTlab](https://ttlab.it/)). Thank you for the original list and the research behind it.
