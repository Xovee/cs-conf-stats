# Data Collection Policy

This is the authoritative policy for researching, deciding, recording, and maintaining conference statistics in CS Conf Stats. Keep authoritative data-collection rules here. `AGENTS.md` and other project documentation may contain short operational summaries linked to this policy; synchronize affected summary text when policy changes. Keep event evidence and work status in the tracking files.

Last reviewed: 2026-12-13.

## 1. Project Scope

The project primarily tracks the main Research, Technical, or Full Paper track of each conference. The goal is a consistent annual series, not exhaustive coverage of every track.

- Track a secondary track only when it is already intentionally included in the series or the maintainer explicitly requests it. If an untracked secondary track appears important, recommend it without adding it.
- Keep Main, Short, Industry, Applied, Findings, Journal, demo, workshop, and other pools separate.
- Do not combine tracks merely because a proceedings preface reports one overall total.
- Preserve a conference's established historical scope when possible. If a newly available number uses a different scope, leave the field incomplete instead of breaking comparability.
- For rolling or journal-first venues, establish a conference-year mapping before adding annual counts; see section 12.

## 2. What Counts as a Submission

Use the number of valid papers that entered the substantive review or decision pool.

- Exclude desk-rejected, invalid, duplicate, and non-compliant papers. Exclude withdrawals that left before substantive review or decision; investigate later withdrawals instead of applying a blanket rule.
- Prefer explicit labels such as `valid submissions`, `eligible submissions`, or `papers sent for review` over an undifferentiated received total.
- Do not sum multiple cycles or resubmission pools unless the source states that the annual figures are unique and non-overlapping.
- Do not treat an initial or conditional acceptance as final when shepherding or a later decision stage can change the count.
- If only an overall total including excluded papers is known, record other verified fields as a partial entry and keep the submission count unresolved.

## 3. Source Standard

Judge every field independently. A location, ordinal, submission count, and accepted count may each have different evidence.

### Official evidence

One direct official source is sufficient when it clearly states or enumerates the field and its scope. Preferred official sources include:

- proceedings prefaces or chair reports;
- conference, society, or publisher pages;
- official accepted-paper lists or programs;
- official transparency reports or submission-system summaries.

Counting a clearly scoped official accepted-paper list is allowed. Record any material exclusions or category boundaries in the research ledger.

### Independent corroboration

When no official source is available, two genuinely independent sources may validate the same exact field and scope. Suitable sources include author homepages, CVs, research-group pages, institutional news, blogs, and public reports.

Two pages copying the same announcement are not independent. An approximate percentage and an exact count do not mutually verify an exact ratio unless the arithmetic and rounding leave only one possible value.

### Inference and estimates

Do not add inferred or estimated counts by default. The maintainer may explicitly approve a defensible estimate or reverse calculation. When approved, store a concise `note` explaining the inference, rounding, or range. Never use an estimate merely as a placeholder for an unknown field.

## 4. Conflicts and Decisions

- First determine whether apparently conflicting figures use different tracks, cycles, validity filters, or decision stages.
- Prefer an official value only after confirming that it matches the project's scope.
- For comparable counts for the same edition, field, track, statistical population, and decision stage that differ by at most three papers, the maintainer authorizes choosing one supported source without another approval. Prefer an explicit official accepted-paper/decision list or chair report over a presentation schedule when applicable. Record the chosen value, alternative counts, sources, and reason in the research ledger, and retain a concise discrepancy note in the event record. Do not average or combine the conflicting values.
- This small-count tolerance does not resolve ambiguous scopes, mixed tracks, overlapping review cycles, conditional versus final acceptances, or unknown substantive-review denominators. Keep those affected fields unresolved. For larger count discrepancies or a policy choice not covered above, present the values, sources, and likely scope difference to the maintainer and continue independent work.
- A missing submission count or missing accepted count is not a reason to reject verified facts; it produces a partial record.
- A concise event `note` should explain an unusual statistical convention or approved inference. It is not a general citation dump.

## 5. Protected Recent Data

Existing records for 2024, 2025, and 2026 in `data/conf.json` are treated as maintainer-confirmed and should not be re-checked during routine sweeps.

Exceptions apply when:

- [If You Know](../If-You-Know.md) explicitly marks a field as missing or uncertain;
- the maintainer explicitly asks to revisit the event.

This protected-year list is deliberate and should be updated explicitly when the project advances to a new collection year.

## 6. Partial Records and Display Behavior

In `yearly_data`, `year` is required. `ordinal`, `location`, `main_track.num_sub`, `main_track.num_acc`, `second_track`, and `note` are independently optional when verified. Do not use `0`, `null`, empty track objects, or invented values for missing facts.

The current application handles partial records as follows:

- acceptance-rate charts and selectivity rankings require both `num_acc` and `num_sub` from the same track;
- submission trend views may use a known `num_sub` without `num_acc`;
- Fun Facts submission and acceptance totals use each known count independently;
- location-based Fun Facts use any verified location;
- every yearly record, including a location-only record, contributes to the event count;
- generated conference pages describe known partial facts without calculating a rate.

This behavior allows useful facts to be published early without pretending that the acceptance rate is known.

## 7. Conference Names and Locations

- `series` is the current canonical short name. Historical or alternate names belong in `metadata.aliases`.
- A rename that changes the canonical series must be handled as a repository-wide data and link migration, not as a note-only edit.
- Verify the actual host city or primary venue from an official conference source.
- Then use the exact `City, Country` display value registered in [canonical locations](../data/locations.json).
- Reuse the repository's existing country and city spelling. Add common alternate forms to `aliases`, pointing to one canonical value.
- For distributed or satellite events, record the principal conference location and explain material exceptions in a note or the research ledger.

The location registry controls spelling and identity consistency; it does not replace factual venue verification.

## 8. Record Status

Classify each researched event into one of four states:

- **Complete:** main-track submission and accepted counts are both verified and recorded.
- **Partial:** at least one useful fact is verified and recorded, but the main-track pair is incomplete.
- **Unresolved:** evidence is insufficient, conflicting, or uses an incompatible scope. Track it without adding an unsupported field.
- **Non-event:** the conference did not hold an edition that year. Record this in the research ledger and do not add a yearly record.

## 9. File Responsibilities

- [data/conf.json](../data/conf.json): published conference metadata and verified or explicitly approved yearly facts.
- [data/locations.json](../data/locations.json): canonical location spellings and aliases.
- [Need-Check.md](../Need-Check.md): operational research ledger, current partial records, source links, conflicts, and next candidates.
- [If-You-Know.md](../If-You-Know.md): concise public list of missing or uncertain statistics where outside help is useful.
- [TODO.md](../TODO.md): product and engineering backlog, not conference research status.
- `dist/` (and legacy generated paths such as `conferences/`, `sitemap.xml`, `robots.txt`, and `output.css`): generated build output; do not hand-edit or commit.

## 10. Standard Workflow

1. Consult this policy unless its current contents are already available in context. Read only relevant event, year, and field entries in both tracking lists and `data/conf.json`; consult `data/locations.json` when locations are involved. Read broader ledger sections only when selecting or reviewing a broader research batch. Code-only changes and instruction-only reviews do not require loading conference records.
2. Skip routine re-checking of protected recent records unless an exception applies.
3. Research official sources first. Use two independent secondary sources only when official evidence is unavailable.
4. Confirm track scope, denominator rules, cycle overlap, and decision stage before accepting a number.
5. Classify each event as complete, partial, unresolved, or non-event. Resolve apparent discrepancies from source scope where possible, and apply the small-count selection rule in section 4 when its conditions hold. For remaining conflicts or policy choices, report the competing values and sources and leave only the affected field unresolved. Continue independent research and record verified fields within the requested scope. An unresolved field does not block completion of the remaining authorized work.
6. Update `data/conf.json`, `data/locations.json`, and the two tracking files as appropriate. Keep source URLs and unresolved details in `Need-Check.md`.
7. For data, site code, build configuration, or generator changes, run `npm run build`, `npm run check`, and `git diff --check`. For Markdown-only documentation or instruction changes that do not affect generated output, run `npm run check:docs` and `git diff --check`. Reuse successful checks for the same file state; rerun affected checks after relevant changes or new failure evidence. Read-only reviews require no build.
8. Review the full diff for accidental generated-file churn or unrelated edits.
9. Commit and push only when the maintainer explicitly requests it.

### Weekly research and independent checks

Start with new decisions, newly published chair reports and proceedings, and partial records with fresh evidence. Check both the conference series site and the edition site. Rotate older gaps when time permits. In the research ledger, record which fields were checked, the primary links and relevant table, page or counting method, and what new evidence would justify another search.

After local verification, give the maintainer one copyable prompt for any fields that need independent research. Include only public venue names, years, tracks, questions and evidence requirements. Withhold candidate answers and omit fields the maintainer has already settled. The maintainer runs the independent search and returns the results.

Treat search snippets and model responses as leads. Open the returned sources, check their independence and scope under sections 2–4, and verify any counts before updating the data. Two models citing the same source supply one source. A newly verified adjacent field may be recorded within sections 1 and 5 even if the original question stays open. Recheck affected files and present the final changes and outstanding decisions to the maintainer. Returned results alone do not authorize a commit or push.

## 11. Changing This Policy

Policy changes should be made here first. Synchronize affected summaries and references, apply the scope-appropriate verification in section 10, and describe the behavioral change clearly in the completion report and any explicitly requested commit. Event-specific decisions belong in event notes or the research ledger, not in this policy.

## 12. Journal and Rolling-Review Venues

Some venues publish their main track through a journal or review it in rolling or multiple cycles. Examples include PVLDB for VLDB, PACM HCI for CSCW, IMWUT for UbiComp, and the multi-cycle ICWSM process. Establish a conference-year mapping before adding annual counts for these venues.

- Anchor every record to a single conference edition. Attribute a paper to the edition at which it is presented, or, when presentation data is unavailable, to the journal volume or issue that the venue's own materials associate with that edition. Record the mapping in [Need-Check](../Need-Check.md).
- Count each paper once, in its final-decision edition. Do not count a paper again because it was revised or resubmitted across cycles; a paper that was first reviewed earlier but finally accepted for edition Y counts at Y.
- Use the number of unique papers that entered substantive review for that edition's main track as the denominator. Sum per-cycle unique submission counts only when the venue states that the cycles are unique and non-overlapping. Otherwise leave the submission count unresolved.
- Never derive counts from an overall rate. A volume-wide or period-wide acceptance rate is not an edition figure.
- Keep journal-only papers, conference-only papers, and secondary tracks separate; do not merge them merely to match a published total.
- Prefer a partial record. When the mapping or a count is unavailable, record only the verified fields and leave the rest unresolved.

Venue-specific mappings are operational and belong in [Need-Check](../Need-Check.md), not in this policy.
