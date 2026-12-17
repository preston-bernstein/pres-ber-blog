---
reviewed: 2026-12-16
---
# Threat model

This covers the Hugo blog repo, its GitHub Actions deploy and the public site it builds.

## Assets
- The FTP credentials in GitHub secrets (server, user, password, port): they can overwrite the live site.
- The published site and its posts: visitors trust the text, links and scripts.
- The reputation of the author: a bad post or link speaks for the author.

## Entry points / trust boundaries
- E1 Pushes and pull requests to this public repo. A push to `main` deploys.
- E2 Third-party code that the build pulls in: the Blowfish theme submodule, npm packages, `linkblog-commons` and the Hugo binary.
- E3 GitHub Actions and the pinned gate bundle.
- E4 The Disqus comment widget, which runs third-party script on every post page.
- E5 Link posts in `data/linkposts.json`, which `scripts/build-linkblog.py` turns into pages.

## Threats
- T1 (E1, tampering) A change merged to `main` publishes a bad page or script.
- T2 (E2, tampering) A compromised dependency or theme update changes the built site or runs code in CI.
- T3 (E3, information disclosure) A workflow leaks the FTP secrets.
- T4 (E3, tampering) A compromised action or gate bundle runs code in the deploy job.
- T5 (E4, tampering) The Disqus script changes behavior on the live site.
- T6 (E5, tampering) A link post carries an unsafe URL.

## Mitigations
- T1 accepted risk: only the owner can push to `main`, and `.github/CODEOWNERS` names the owner. `geo-gate.py` and the Playwright tests run before the FTP step in `.github/workflows/main.yml`, but they check structure, not intent.
- T2 mitigated: the lockfile pins npm packages, `.npmrc` sets a release-age delay, the theme is a submodule at a fixed commit, and `main.yml` installs `linkblog-commons` from a commit SHA. The Hugo download in CI is checked against a SHA-256 in `gates.yml`; `main.yml` does not check it, so that part is open.
- T3 mitigated: workflows set `permissions: contents: read`, every checkout sets `persist-credentials: false`, and only the deploy step in `.github/workflows/main.yml` reads the FTP secrets.
- T4 mitigated: every action is pinned to a full SHA, `.gates-pin` pins the bundle to a commit SHA, and `scripts/gates.sh` checks each downloaded file against a checksum list.
- T5 accepted risk: the widget is a hosted third-party script with no integrity check.
- T6 mitigated: `scripts/build-linkblog.py` rejects a URL that does not start with `http://` or `https://`.

## LLM / agent threats
This follows the OWASP 2026 LLM Top 10.
- T7 prompt injection (LLM01): an agent that drafts posts reads web pages and notes, and text in them could steer it. `CLAUDE.md` requires a recorded intake and a human review before a post ships. This is open: the rule is written text only.
- T8 sensitive information disclosure (LLM02): a draft could include a private detail. The owner reads each post before merge. This is accepted risk.
- T9 excessive agency (LLM06): an agent can push to a branch and open a pull request, but only the owner merges to `main`, which is the deploy trigger. This is mitigated by that review.

Lethal trifecta: a drafting agent reads private notes and untrusted web pages, and it can open pull requests on a public repo, which is external communication. It holds all three legs. The human review before merge is the only cut.
