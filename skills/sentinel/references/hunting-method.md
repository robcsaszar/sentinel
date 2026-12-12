# Hunting Method

How to read code during Phase 2. The checklist says *what* to check; this file says *how* to look so a control that exists on one path but not its sibling is not missed.

## Contents

- [Trace each input](#trace-each-input)
- [Route inventory](#route-inventory)
- [Lifecycle walk](#lifecycle-walk)
- [Derived copies](#derived-copies)

## Trace each input

Follow each untrusted input from where it enters to where it lands: parse → identity → authorization → normalization → state → derived copies → final sink. A control counts only if it sits on that path before the sink.

Read the sibling paths that produce the same effect: error, retry, batch, legacy, migration, cancellation, and fallback handlers. Compare sibling controls for equivalence, not just presence — a length cap of 60 on one schema and none on its twin is the finding.

Test the values the interface accepts: absent, empty, zero, negative, maximum, over-limit, duplicate, mixed encoding, stale, revoked, reordered, concurrent. Where one component hands a value to the next, check both read it the same way (decoding, case, units, trailing slash).

Stop a line of investigation once the invariant is settled either way, and record the verdict.

## Route inventory

Build this before the checklist. One row per route, server action, RPC method, and WebSocket message type:

```text
| Route / message | Method | Auth | Authz (owner/role) | CSRF / Origin | Rate limit | Input cap |
```

Then group peers — routes that act on the same resource or need the same role — and look for the outlier: the one route in a group that lacks a check its peers have. The effective protection of an operation is that of its weakest path, not its most polished one. A whole group that lacks a control is a finding too.

Check that authentication is the default and public routes are explicit exceptions. A route outside the protected group, in a catch-all, or matched by a prefix or unanchored public-path rule has no authentication.

## Lifecycle walk

Run after the checklist, once per credential and challenge type (session, access/refresh token, reset token, invite, one-time code, API key, WebSocket connection):

issue → store → transmit → consume → refresh → revoke

At each step ask: is it bound to the right principal, purpose, and expiry? Is it single-use where it must be, atomically? Then check the end states: logout, password change, role change, account disable or deletion. A token, session, or open connection that stays accepted after its end state is the finding.

## Derived copies

Data that is filtered or authorized on its primary path often leaks through a copy with weaker rules: broadcast messages, snapshots, caches, exports, search indexes, previews, logs, analytics. For each sensitive field, list every place a copy is made and check the copy gets the same field selection and audience check. An object spread (`{ ...internal }`) into a response or broadcast is the common shape.
