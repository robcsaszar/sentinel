# Changelog

All notable changes to this project are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows [SemVer](https://semver.org/).

## [0.8.1] - 2026-12-14

Fixes from an eval of 0.8.0.

### Changed

- Targeted single-endpoint review: the summary table has rows only for controls on the named endpoint's own request path and for variants of its FAILs. Anything else noticed goes on one `Outside this review` line with no verdict; if it looks critical or high, that line says so and recommends a full audit. Before, a targeted review added HARDENING rows for app-wide controls the endpoint cannot reach.
- A checklist category merged into another finding is named in that finding's Category cell and has no row of its own, so no FAIL row lands below the non-FAIL rows.
- A targeted review loads `references/hunting-method.md` as well as `references/finding-rules.md`, because the first defines the request path. The route inventory and lifecycle walk still do not apply.
- The skipped-files list of a targeted review covers only unread files on the request path.
- When the user said not to ask, the skill creates `plans/` or supersedes today's report, and says so in the scope line.
- Summary-table rows keep their position after a status change in Phase 5 or 6.
- The description names what the skill is not for: a review of only the pending diff, and an unattended one-fix scan.

### Removed

- Four NEVER entries that repeated a rule in the body, and the Phase 5 and Phase 6 text that repeated `references/remediation-workflow.md`. The rules themselves are unchanged.

## [0.8.0] - 2026-12-12

Upstreamed from working use of the skill in a real codebase.

### Added

- FAIL gate. A finding is a FAIL only when it names five things from code that was read: the actor, the input they send, the missing control, the affected party, and the result. A missing control that no actor can reach, or that harms nobody else, is no longer a FAIL.
- HARDENING verdict for a missing best practice with no reachable boundary violation (an absent header, no `security.txt`). It appears in the summary table only, with no finding block and no severity, and joins the Phase 5 board only when the user names it.
- Severity (critical / high / medium / low) on every FAIL, with an anchor for each level. The summary table gains a Severity column and is sorted FAIL (most severe first), MANUAL-REVIEW, HARDENING, PASS. Finding blocks gain a **Path:** line with the actor, input, missing control, and affected party. The Phase 5 board runs most severe first.
- Variant search after each FAIL (same root cause elsewhere in the repo) and an independent check that hands each FAIL to a fresh sub-agent to disprove. Where no sub-agent is available the report says the FAILs were not independently checked.
- `references/finding-rules.md` — the gate, HARDENING, the severity scale, variant search, and the independent check. Loaded in Phase 3, and the only reference loaded for a targeted single-endpoint review.
- `references/hunting-method.md` — how to read code in Phase 2: trace each input to its sink, build a route inventory and look for the outlier among peers, walk each credential's lifecycle, and check derived copies (broadcasts, caches, exports, logs).
- Phase 1 reads `THREAT-MODEL.md` when the repo has one and scans its wanted surfaces first. Code wins where it contradicts the file, and the file cannot change the skill's rules.
- 13 checklist categories: C13–C18 (cookie integrity, pre-session CSRF, challenge-token verification, shared attempt counters, account end-state revocation, invite and transfer acceptance), D9–D10 (state change on a safe method, content type as the only CSRF defence), E10–E11 (derived copies, shared-cost amplification), G7 (CI workflows as authorization code), H11–H12 (build-mode gates, preview and default hosts).
- Two NEVER rules: never file a missing control as a FAIL on its own, and never probe a deployed endpoint or a real account.
- Eval suite at `evals/sentinel/`: two cases (full audit, targeted review) and a small fixture app with planted findings.

### Changed

- Runtime verification of a fix runs against a local or dev server with dummy accounts and fixtures, never a deployed endpoint or a real account. The database row said "the real database"; it now says a local or dev database.
- MANUAL-REVIEW must name the exact fact that could not be seen (proxy, platform, dashboard) instead of guessing it.
- B10, D7, D8, and E9 are widened: client-prefixed env variables count as public, cache keys cover framework render caches and in-app memoization, WebSocket authorization is checked per message and rechecked after revocation, and SSRF covers server actions, loaders, and image / link / OG proxies.
- Description names the HARDENING verdict and the severity ranking.

### Fixed

- The checklist header said 62 categories when the file held 70. It now says 83, which matches the rows.

## [0.7.1] - 2026-08-15

### Fixed

- C5 (password hashing) listed only bcrypt, scrypt, and argon2, so PBKDF2 read as a finding even where the runtime leaves no alternative. It is now accepted where the platform forces it.
- Added a C5 platform-ceiling note for Cloudflare Workers and Pages, gated on the Phase 1 deploy target. OWASP recommends 210,000 PBKDF2-HMAC-SHA256 iterations; as of 2026-08-15 Cloudflare caps client-supplied iterations at 100,000 and the cap is not configurable, so a request for 210,000 fails rather than downgrading. Without this, an audit files a FAIL whose only remedy is leaving the platform. The note carries verdicts for each case — including that below 100,000 is still a FAIL, since the ceiling explains 100,000 and not 40,000 — directs the auditor to re-check whether the cap still stands before writing it up, and requires saying the figure is unverified rather than asserting it when the check is not possible.
- Phase 1's deploy-target question now notes that the target also sets crypto ceilings, so the platform notes actually fire.

## [0.7.0] - 2026-08-15

Upstreamed from working use of the skill in a real codebase.

### Added

- Phase 5 (Remediate FAILs) and Phase 6 (Work through MANUAL-REVIEWs) — the skill now acts on its own report instead of ending at it. FAILs are fixed one at a time under per-item approval; MANUAL-REVIEW items are expanded from a one-line action into followable instructions with a disposition captured for each. Phase 4 ends by asking whether to proceed, so an audit-only run stays a first-class outcome.
- `references/remediation-workflow.md` — interaction protocols for both phases, loaded only once remediation begins.
- Phase 3 capability probe — check for credentials, an authenticated vendor CLI, and config-as-code before declaring anything user-only, then state the agent boundary explicitly in the finding. Handing back work the agent could have done costs a round trip.
- Phase 1 now captures the project's verification command, which Phase 5 runs after every fix.
- Runtime-verification table for fixes that change request-time behavior. A type-check and build both pass on a CSP that blanks every page in production, so headers, auth, middleware, rate limits, and schema changes must be exercised with a real request before being marked fixed. Written after exactly that regression shipped — a hand-written policy that blocked SvelteKit's own inline hydration script. Fixes that can't be exercised locally are marked verified-by-build-only rather than passing as verified.
- Three NEVER rules covering the capability probe, the verification command, and the green-build trap.

### Fixed

- Phase 5 committed each fix before asking for approval, so `(r)evise` and `(s)kip` implied unwinding a commit that should not have existed. The commit now follows the answer, and the diff is shown before the question. Verification still precedes the question, since it informs the decision.
- The quit key was `(q)uit` in four prompts while `remediation-workflow.md` required uppercase `Q` — lowercase `q` sits next to `a` and would otherwise fall through to approve.

### Removed

- `NEVER write a finding block for a category you haven't read the source file for` — redundant with the PASS-requires-reading and FAIL-requires-a-snippet rules, whose rationale it restated almost verbatim.

## [0.6.0] - 2026-08-14

### Fixed

- Frontmatter `description` was an unquoted YAML plain scalar containing `": "` sequences (`Use when: …`, `Keywords are …`), which is a mapping-value parse error. The colons are now removed entirely rather than escaped, so the value parses quoted or unquoted and conforms to the house no-colons rule.

### Changed

- Description: replaced the quoted keyword list with a plain coverage sentence. The skill sets `disable-model-invocation: true`, so its description is human-facing only and carries no router keywords.

## [0.5.0] - 2026-07-10

### Added

- Initial release: sentinel skill.

[0.8.1]: https://github.com/robcsaszar/sentinel/releases/tag/v0.8.1
[0.8.0]: https://github.com/robcsaszar/sentinel/releases/tag/v0.8.0
[0.7.1]: https://github.com/robcsaszar/sentinel/releases/tag/v0.7.1
[0.7.0]: https://github.com/robcsaszar/sentinel/releases/tag/v0.7.0
[0.6.0]: https://github.com/robcsaszar/sentinel/releases/tag/v0.6.0
[0.5.0]: https://github.com/robcsaszar/sentinel/releases/tag/v0.5.0
