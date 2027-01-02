# Data Collection Policy

This is the authoritative policy for researching, deciding, recording, and maintaining conference statistics in CS Conf Stats. Keep authoritative data-collection rules here. `AGENTS.md` and other project documentation may contain short operational summaries linked to this policy; synchronize affected summary text when policy changes. Keep event evidence and work status in the tracking files.

Last reviewed: 2027-01-02.

## 1. Project Scope

The project primarily tracks the main Research, Technical, or Full Paper track of each conference. The goal is a consistent annual series, not exhaustive coverage of every track.

- Track a secondary track only when it is already intentionally included in the series or the maintainer explicitly requests it. If an untracked secondary track appears important, recommend it without adding it.
- Keep Main, Short, Industry, Applied, Findings, Journal, demo, workshop, and other pools separate.
- Do not combine tracks merely because a proceedings preface reports one overall total.
- Preserve each series' historical track boundaries. Within the same edition and track, use section 4 to choose the closest supported count when the exact figure is unavailable.
- For rolling or journal-first venues, establish a conference-year mapping before adding annual counts; see section 12.

## 2. What Counts as a Submission

The rate measures the share of valid peer-reviewed papers that the conference accepted in its regular selection process. For each edition and track, divide `num_acc` by `num_sub` using the same cohort. Round only for display or export. The definitions below are the target for every year. Use section 4 when records are incomplete and section 12 to map rolling or journal submissions to an edition.

### Submissions (`num_sub`)

- Count each valid paper once if reviewers actually assessed it. Exclude desk rejections, invalid or non-compliant papers, duplicates and withdrawals before substantive peer review. A chair's decision alone does not establish peer review.
- Prefer an official count of papers reviewed. For individual papers, a substantive referee report or official review score establishes review. Eligibility, reviewer assignment and dispatch for review alone do not. Check what the organizers mean by labels such as `valid submissions` and `papers sent for review`.
- Count a reviewed paper even if the author withdrew it before notification. A withdrawal label alone does not establish whether review took place.
- Distinguish full submissions received, papers still active when reviews were released and papers with decisions. A snapshot can omit earlier reviewed withdrawals. Check the date and exclusions before using any of these counts. Do not attribute a difference to withdrawals, desk rejections or duplicates without evidence.
- Do not sum multiple cycles or resubmission pools unless the source states that the annual figures are unique and non-overlapping.

### Acceptances (`num_acc`)

- Use the conference's regular decision notification as the cutoff. Count each unconditional acceptance in the reviewed cohort at that point. For a formal multi-stage process, count a conditional or shepherded paper only when the required decision stage ends in unconditional acceptance.
- Keep both counts fixed after notification. An accepted paper that is later withdrawn remains in both counts. A later waitlist promotion, replacement or other addition does not increase the original acceptance count. If the replacement was reviewed in that cohort, it already counts in the denominator.
- Correct errors in the record of the original decisions when supported by evidence. Distinguish such corrections from later changes to the program or publication list. Record material differences and the decision date or stage in the ledger. A schedule alone cannot establish attendance or explain an omission.
- Count oral, spotlight and poster papers once each. Add categories only when they are disjoint. Deduplicate overlapping presentation lists by paper ID. An invitation to another track does not count as a main-track acceptance.
- Describe `num_sub - num_acc` as papers **not accepted** in that track. This remainder can include reviewed withdrawals and invitations to other tracks as well as rejections.

## 3. Source Standard

Judge every field independently. A location, ordinal, submission count, and accepted count may each have different evidence.

### Official evidence

One direct official source is sufficient when it clearly states or enumerates the field and its scope. Preferred official sources include:

- proceedings prefaces or chair reports;
- conference, society, or publisher pages;
- official accepted-paper lists or programs;
- official transparency reports or submission-system summaries.

Counting a clearly scoped official accepted-paper list is allowed. Prefer a decision notification, decision list or chair report covering the regular selection round. A program or proceedings list establishes the original count only if it represents those decisions. Otherwise assess it as a possible proxy under section 4.

### Independent corroboration

When no official source is available, two genuinely independent sources may validate the same exact field and scope. Suitable sources include author homepages, CVs, research-group pages, institutional news, blogs, and public reports.

Two pages copying the same announcement are not independent. Trace each field to its source. A study that takes a value from CS Conf Stats cannot corroborate that value. Check any new primary evidence it identifies directly. An approximate percentage and an exact count do not mutually verify an exact ratio unless the arithmetic and rounding leave only one possible value.

### Reconstructions and estimates

For a reconstruction, record source versions, stages, inclusion criteria, exclusions and arithmetic in [Need Check](../Need-Check.md). Match stable IDs first. If IDs change, document how titles, abstracts or reviews establish identity and which matches remain uncertain. Correct for documented, non-overlapping differences. For example, subtract known desk rejections from a submission total that includes them. Never assume all missing papers had the same outcome.

An observed count for a nearby stage is a **proxy**. A count derived from assumptions about missing papers or by reversing a rounded percentage is an **estimate**. Estimates require explicit maintainer approval for that field and edition. Explain any approved inference, rounding or range in the event `note`. Never use an estimate as a placeholder.

## 4. Conflicts and Decisions

### Choose the closest supported count

Apply the same standard to recent and historical editions. Check the original sources for each field under section 3. Choose by the papers covered, exclusions and decision stage. Numerical closeness to a previous entry or a typical acceptance rate carries no weight.

1. **Direct count.** Prefer a reported total or a complete list that matches section 2.
2. **Reconstruction.** Reconstruct the target from documented counts or paper records when possible. If coverage is uncertain, compare the reconstruction with other proxies and use the best-supported match.
3. **Proxy.** When the exact count is unavailable, record the closest reliable count for that edition and track without waiting for separate approval. Prefer a source that links the two counts to the same cohort when other evidence is comparable.

| Field | How to choose a proxy |
| --- | --- |
| Submissions | Prefer a review-stage count or a decision list with documented coverage. Check for reviewed withdrawals that the snapshot may omit. Use full papers received as a last resort and flag any known or possible inclusion of unreviewed papers. Abstract registrations alone are insufficient. |
| Acceptances | Prefer the list closest to regular notification. If only the program or proceedings survive, deduplicate papers, account for documented later changes and explain any remaining uncertainty about the original decisions. |

The same source requirements apply to proxies. Verify what the source actually counted. Keep the edition, track and cohort compatible across both fields. Never combine mixed tracks, overlapping cycles or counts known to describe unrelated groups of papers.

### Resolve disagreements and record the choice

- Separate different populations or stages before comparing counts. Choose the better match above even if the gap exceeds three papers. A one-paper difference between decisions and publication still represents two stages.
- For the **same field, population and stage**, use a documented correction first. If comparable sources still differ by at most three papers, choose the better-supported source. Prefer a direct decision list or chair report to a schedule. Never average competing values.
- If a larger same-scope conflict persists, the track or edition is unclear, or no defensible count exists, leave only that field open. Give the maintainer the candidates, sources and unresolved issue. Keep independently supported fields.
- Store the chosen counts in `num_sub` and `num_acc` and compute the rate normally when both are available. For each reconstruction, proxy or resolved discrepancy, explain the method or actual stage and material limitations in the event `note`. Label a proxy as such. Keep source links, alternative counts, the reason for the choice and what would improve it in [Need Check](../Need-Check.md).
- Replace a proxy when stronger evidence establishes a closer match to the original cohort, subject to section 5. A later publication date alone gives a source no priority.

## 5. Protected Recent Data

Existing records for 2024, 2025, and 2026 in `data/conf.json` are treated as maintainer-confirmed and should not be re-checked during routine sweeps.

Exceptions apply when:

- [If You Know](../If-You-Know.md) explicitly marks a field as missing or uncertain;
- the maintainer explicitly asks to revisit the event.

This protected-year list is deliberate and should be updated explicitly when the project advances to a new collection year.

## 6. Partial Records and Display Behavior

In `yearly_data`, `year` is required. Record `ordinal`, `location`, `main_track.num_sub`, `main_track.num_acc` and `second_track` independently as evidence permits. Include a `note` when required by sections 3–4. Do not use `0`, `null`, empty track objects, or invented values for missing facts.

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
- Verify the host city or primary venue against an official source. Recheck the edition site when finalizing the statistics. For upcoming meetings, set `"location_status": "announced"` and retain it even when both paper counts are complete.
- After the meeting, verify where it took place using the official final program, a chair report or proceedings. Check for late moves, postponements and changes to online delivery. Update `location` if needed (use `Online, Online` for a fully virtual event), then remove `location_status` only when the actual venue is confirmed. Record the source and check date in [Need Check](../Need-Check.md), even when the city is unchanged. If evidence is inconclusive, keep the flag and record what to check next.
- Use the exact `City, Country` display value registered in [canonical locations](../data/locations.json).
- Reuse the repository's existing country and city spelling. Add common alternate forms to `aliases`, pointing to one canonical value.
- For distributed or satellite events, record the principal conference location and explain material exceptions in a note or the research ledger.

The location registry controls spelling and identity consistency; it does not replace factual venue verification.

## 8. Record Status

Classify each researched event into one of four states:

- **Complete:** both main-track counts are recorded under sections 2–4. A complete pair may include a documented proxy and remain open to better evidence.
- **Partial:** at least one useful fact is recorded, but the main-track pair is incomplete.
- **Unresolved:** evidence is insufficient, conflicting, or uses an incompatible scope. Track it without adding an unsupported field.
- **Non-event:** the conference did not hold an edition that year. Record this in the research ledger and do not add a yearly record.

## 9. File Responsibilities

- [data/conf.json](../data/conf.json): published conference metadata, yearly facts, selected counts and explanatory notes.
- [data/locations.json](../data/locations.json): canonical location spellings and aliases.
- [Need-Check.md](../Need-Check.md): operational research ledger, current partial records, source links, conflicts, and next candidates.
- [If-You-Know.md](../If-You-Know.md): concise public list of missing or uncertain statistics where outside help is useful.
- [TODO.md](../TODO.md): product and engineering backlog, not conference research status.
- `dist/` (and legacy generated paths such as `conferences/`, `sitemap.xml`, `robots.txt`, and `output.css`): generated build output; do not hand-edit or commit.

## 10. Standard Workflow

1. Consult this policy unless its current contents are already available in context. Read only relevant event, year, and field entries in both tracking lists and `data/conf.json`; consult `data/locations.json` when locations are involved. Read broader ledger sections only when selecting or reviewing a broader research batch. Code-only changes and instruction-only reviews do not require loading conference records.
2. Skip routine re-checking of protected recent records unless an exception applies.
3. Research official sources first. Use two independent secondary sources only when official evidence is unavailable.
4. Check the edition, track, cycle overlap, evidence of actual peer review and regular decision cutoff. Compare available counts with section 2 and select each field under section 4.
5. Classify each event as complete, partial, unresolved, or non-event. Report any remaining conflicts with the competing values and sources. Continue independent work within the requested scope.
6. Update `data/conf.json`, `data/locations.json`, and the two tracking files as appropriate. Keep source URLs and unresolved details in `Need-Check.md`.
7. For data, site code, build configuration, or generator changes, run `npm run build`, `npm run check`, and `git diff --check`. For Markdown-only documentation or instruction changes that do not affect generated output, run `npm run check:docs` and `git diff --check`. Reuse successful checks for the same file state; rerun affected checks after relevant changes or new failure evidence. Read-only reviews require no build.
8. Review the full diff for accidental generated-file churn or unrelated edits.
9. Commit and push only when the maintainer explicitly requests it.

### Weekly research and independent checks

Start with new decisions, newly published chair reports and proceedings, and partial records with fresh evidence. Include recently concluded meetings still marked `announced`, even for complete records, and apply [section 7](#7-conference-names-and-locations). Check both the conference series site and the edition site. Rotate older gaps when time permits. In the research ledger, record which fields were checked, the primary links and relevant table, page or counting method, and what new evidence would justify another search.

After local verification, give the maintainer one copyable prompt for any fields that need independent research. Include only public venue names, years, tracks, questions and evidence requirements. Withhold candidate answers and omit fields the maintainer has already settled. The maintainer runs the independent search and returns the results.

Treat search snippets and model responses as leads. Open the returned sources, check their independence and scope under sections 2–4, and verify any counts before updating the data. Two models citing the same source supply one source. A newly verified adjacent field may be recorded within sections 1 and 5 even if the original question stays open. Recheck affected files and present the final changes and outstanding decisions to the maintainer. Returned results alone do not authorize a commit or push.

## 11. Changing This Policy

Policy changes should be made here first. Synchronize affected summaries and references, apply the scope-appropriate verification in section 10, and describe the behavioral change clearly in the completion report and any explicitly requested commit. Event-specific decisions belong in event notes or the research ledger, not in this policy.

## 12. Journal and Rolling-Review Venues

Some venues publish their main track through a journal or review it in rolling or multiple cycles. Examples include PVLDB for VLDB, PACM HCI for CSCW, IMWUT for UbiComp, and the multi-cycle ICWSM process. Establish a conference-year mapping before adding annual counts for these venues.

- Anchor every record to a single conference edition. Attribute a paper to the edition at which it is presented, or, when presentation data is unavailable, to the journal volume or issue that the venue's own materials associate with that edition. Record the mapping in [Need-Check](../Need-Check.md).
- Count each paper once, in its final-decision edition. Do not count a paper again because it was revised or resubmitted across cycles; a paper that was first reviewed earlier but finally accepted for edition Y counts at Y.
- Count unique, valid papers that received substantive peer review for that edition's main track under section 2. Sum per-cycle reviewed counts only when the venue states that the cycles are unique and non-overlapping. Otherwise look for a deduplicated edition total under section 4.
- Never derive counts from an overall rate. A volume-wide or period-wide acceptance rate is not an edition figure.
- Keep journal-only papers, conference-only papers, and secondary tracks separate; do not merge them merely to match a published total.
- Use a proxy only when the edition mapping is established. Keep a partial record when no compatible annual count is available.

Venue-specific mappings are operational and belong in [Need-Check](../Need-Check.md), not in this policy.
