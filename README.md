<p align="center"><img src=".github/sentinel.png" width="400" alt="sentinel banner"/></p>

# sentinel

Security skill scans code. XSS, SQLi, auth gaps found. File:line evidence + fix, not vibes.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) [![skills.sh](https://skills.sh/b/robcsaszar/sentinel)](https://skills.sh/robcsaszar/sentinel)

A static security audit skill for web application codebases: stack triage, checklist-driven scan, and a severity-ranked PASS/FAIL/HARDENING/MANUAL-REVIEW report with file:line evidence and remediation code.

These skills follow the [Agent Skills specification](https://agentskills.io/specification) so they can be used by any skills-compatible agent.

## Installation

### npx skills

```
npx skills add robcsaszar/sentinel
```

### Marketplace

```
/plugin marketplace add robcsaszar/sentinel
/plugin install robcsaszar-sentinel@sentinel
```

### Manually

Copy the `skills/` directory into your project's `.claude/skills/`.

## Skill

`sentinel` runs a rigorous static security audit of a web application codebase. It starts with a stack triage phase (framework, database driver, auth mechanism, deploy target, file uploads, outbound calls), then builds a route inventory and works through an 83-category checklist, reading real source rather than working from memory. Every candidate passes a five-part gate before it is filed as a FAIL: a named actor, the input they send, the missing control, the affected party, and the result. A missing best practice that nobody can reach is HARDENING, not a vulnerability. The output is a summary table (PASS / FAIL / HARDENING / MANUAL-REVIEW), FAILs ranked by severity, followed by evidence-backed finding blocks with file:line citations and remediation code that matches the project's actual framework and libraries. Use it for a security audit, a pre-release or pre-pen-test scan, or a vulnerability review.

## Evals

The eval suite lives in [`evals/sentinel/`](evals/sentinel/), outside the skill directory: two cases in `evals.json` and a small self-contained fixture app with planted findings under `files/fixture/`. The fixture is deliberately vulnerable; do not deploy it.

The rest of my skills and agents are listed at [nhg.design/skills](https://nhg.design/skills).

## License

[MIT](LICENSE) © Rob Csaszar
