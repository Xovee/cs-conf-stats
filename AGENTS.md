# Project Instructions

These instructions apply to the entire repository.

## Read First

Before conference-data research or edits, consult the authoritative [data collection policy](./docs/data-collection-policy.md) unless its current contents are already available in context. Read only the relevant event, year, and field entries in [Need Check](./Need-Check.md), [If You Know](./If-You-Know.md), and [conference data](./data/conf.json); consult [canonical locations](./data/locations.json) when locations are involved. Read broader ledger sections only when selecting or reviewing a broader research batch. Code-only changes and instruction-only reviews do not require loading conference records.

Do not reconstruct policy from old chat history or individual event notes. Use the data collection policy as the authoritative project policy. During an authorized editing task, correct directly related stale references when the intended behavior is clear. During a read-only review, report discrepancies without editing. If reconciliation would change policy or expand the task, present the decision needed and continue unaffected work.

## Data Work

- The default statistical scope is the main Research, Technical, or Full Paper track. Add a secondary track only when it is already intentionally tracked or the user explicitly requests it.
- Count unique valid papers that received substantive peer review, including reviewed withdrawals. Assignment or a chair decision alone is insufficient. Exclude desk rejections, invalid submissions, duplicates, policy violations and withdrawals before review.
- Count unconditional acceptances at regular decision notification, once across presentation formats. Later withdrawals, replacements and additions leave the original counts unchanged. See [policy section 2](./docs/data-collection-policy.md#2-what-counts-as-a-submission) for conditional decisions and corrections.
- Follow [policy section 4](./docs/data-collection-policy.md#4-conflicts-and-decisions) for every year. Seek direct counts, then reconstruct from evidence. If exact counts are unavailable, use the closest supported proxy for the same edition and track without separate approval. Compare coverage and stage. Describe the method and limits in the event note and document alternatives, sources and deduplication in the ledger. Estimates based on assumptions or reverse calculations still require approval.
- Treat existing 2024-2026 records as confirmed. Do not re-check or replace them unless `If-You-Know.md` marks the field as missing or uncertain, or the user asks for a review.
- Official sources are preferred. Without an official source, require two independent sources that verify the same field and scope.
- Partial yearly records are valid. Never invent missing values or use `0` or `null` as placeholders.
- Every location must use the exact canonical display form in `data/locations.json`, after the event location itself has been verified from an official source. Recheck the venue when finalizing statistics. Include recently concluded editions marked `announced` in weekly checks, even if counts are complete. Clear the flag only after verifying and documenting the actual venue under [policy section 7](./docs/data-collection-policy.md#7-conference-names-and-locations).
- The three-paper tolerance applies only to the same field, population and stage. Document the choice and discrepancy in the ledger and event note. Surface larger unresolved same-scope conflicts or unclear track boundaries to the user. Leave only unsupported fields open and continue independent work within scope.

## Weekly Updates

- Run one independent project conversation each Saturday at 15:00 Asia/Shanghai. Codex (Astra 6.3 High, Standard) owns research, decisions, local edits and verification. Resume from the latest ledger entry and available run memory. Follow the [weekly research workflow](./docs/data-collection-policy.md#weekly-research-and-independent-checks).
- Finish local research, edits and checks first. For unresolved questions worth a second search, end the weekly report with one self-contained, copyable prompt for Gemini 4 Neon High. The maintainer sends it to AGY manually and brings the reply back. Never invoke AGY or Gemini automatically. If no follow-up is needed, say so and omit the prompt.
- When the maintainer returns the reply, reopen the sources, reconcile evidence, update verified fields locally and rerun affected checks. Summarize the final diff, including candidate values and reasons for any decisions left to the maintainer. Wait for explicit approval before committing. Push or deploy only on explicit request. Do not stage or publish during scheduled runs.

## Editing Boundaries

- Edit source data (`data/`) and Astro source files (`src/`, `public/`); regenerate static output in `dist/` with `npm run build` when the change affects it.
- Do not hand-edit `dist/` or commit generated build output (`dist/`, `.astro/`, `conferences/`, `sitemap.xml`, `robots.txt`, `output.css`); CI builds `dist/` and syncs it to deployment.
- Keep authoritative data-collection rules in `docs/data-collection-policy.md`. This file may contain a short operational summary linked to the policy; synchronize affected summary text when policy changes. Keep `Need-Check.md` operational and `If-You-Know.md` public-facing, with event evidence and work status in the tracking files.
- Preserve unrelated user changes in a dirty worktree.
- Commit or push only when the user explicitly asks.

## Verification

- For data, site code, build configuration, or generator changes, run `npm run build`, `npm run check`, and `git diff --check`, then review the resulting diff.
- For Markdown-only documentation or instruction changes that do not affect generated output, run `npm run check:docs` and `git diff --check`, and review the changed text.
- Reuse successful checks for the same file state; rerun affected checks after relevant changes or new failure evidence. Read-only reviews require no build.
