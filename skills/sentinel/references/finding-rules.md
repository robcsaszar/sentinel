# Finding Rules

The gate every candidate passes before it gets a verdict, the severity scale, and the two checks that run after classification. Loaded in Phase 3.

## Contents

- [The FAIL gate](#the-fail-gate)
- [HARDENING](#hardening)
- [Severity](#severity)
- [Variant search](#variant-search)
- [Independent check](#independent-check)

## The FAIL gate

A FAIL names all five, from code you read:

1. **Actor** — the lower-trust principal and what they start with (anonymous visitor, signed-in user, lower role, another tenant).
2. **Input** — the value, request, or action they send.
3. **Missing control** — the check that should reject, bind, limit, or revoke it, and where it should sit.
4. **Affected** — the other principal, resource, or shared service that is harmed.
5. **Result** — what concretely happens: read another user's record, take over a session, run script in a victim's page, exhaust a shared resource.

Plus a snippet and a fix. The finding block's **Path:** line fills four slots — `actor: … · input: … · missing control: … · affected: …` — with the result in **Risk:**. A slot you cannot fill sends the item back through the gate. Then route anything that fails the gate:

| Gate outcome | Verdict |
|---|---|
| All five named from source | FAIL |
| Control missing, but no actor can reach it or nobody else is affected | HARDENING |
| A deciding fact is outside the repo (proxy, CDN, dashboard, IdP, browser policy) | MANUAL-REVIEW — name the exact missing fact |
| Source disproves the path (a visible control stops it) | PASS — cite the control |

Never strengthen the effect past what the code shows: a crash is not code execution, ordinary work is not shared denial of service, an action on your own data is not privilege gain. Self-impact is not a finding.

## HARDENING

A missing best practice with no reachable boundary violation: an absent header, a missing SRI attribute, no `security.txt`. It goes in the summary table only, with a one-line suggestion in Notes. No finding block, no severity, and it is not on the Phase 5 board unless the user names it.

A missing control becomes a FAIL only when you can complete the gate — e.g. a missing `frame-ancestors` is HARDENING until a state-changing page that a click can trigger makes it clickjacking.

## Severity

Every FAIL gets one. HARDENING and MANUAL-REVIEW get none.

| Level | Anchor |
|---|---|
| critical | Anyone, with no account, can run code on the server, read or write the whole database, or sign in as any user. |
| high | A control the system relies on stops working for real: auth is skipped, one user reads or changes another's data, script stored by one user runs for others, a signed-in user runs code, or an anonymous request takes a shared service down. |
| medium | A real boundary is crossed, but only for a few resources, under unusual conditions, or with limited damage. |
| low | The attacker spends sustained effort for little gain, or a disclosure hands a named attack its next step (a version with a known exploit, an internal host an SSRF can reach). |

A disclosure that enables no named attack — a stack trace, a framework name, an internal path — is HARDENING, not low.

To choose between high and medium, ask: is the control defeated, or only weakened? Name the damage in one sentence; if you cannot, drop a level. The rating never goes above what the evidence shows.

## Variant search

After each FAIL, search the repo for the same root cause: the same call, the same pattern (spread into a response, array schema without a count cap, route outside the guard list), the same missing check on a peer. Merge variants under one finding with every location listed when they share a fix; give a variant its own row when its conditions or impact differ. Establish each variant from its own source — do not copy the parent finding's conclusion.

## Independent check

Last step before the report. If the harness can start a sub-agent, give each FAIL — snippet, five-part gate, severity — to a fresh agent that did not find it, with one instruction: try to disprove it from the source. It re-reads every cited line and looks for a control on the path.

| Result | Action |
|---|---|
| Survives | Keep |
| Refuted | Re-verdict as PASS or HARDENING, with the reason in Notes |
| Impact smaller | Lower the severity |

If no sub-agent is available, say so in the report's scope line: "FAILs not independently checked."
