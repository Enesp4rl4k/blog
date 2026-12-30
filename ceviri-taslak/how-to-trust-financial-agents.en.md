> **Original Turkish title:** Finansal ajanlara nasıl güvenilir: orantılı onay eşiği, bağımsız doğrulama ve küçülen borç
> **Original URL:** https://enesp4rl4k.github.io/blog/yazilar/finansal-ajanlara-nasil-guvenilir/
> **Original date:** 2026-12-08
> **Status:** DRAFT translation, not published
> **Suggested English title:** How to Trust Financial Agents: Proportional Approval Thresholds, Independent Verification, and Shrinking Debt

---

# How to Trust Financial Agents: Proportional Approval Thresholds, Independent Verification, and Shrinking Debt

*While building an agent-based CFO platform for family businesses, the real challenge turned out not to be model intelligence, but auditability. Notes on confidence gates, proportional materiality thresholds, and an architecture debt ratchet.*

Most companies in Turkey are family businesses, and in most of those that fail to pass to the second or third generation, the real problem is not the market but a **lack of governance**: every approval comes verbally from the founder, who is authorized for what is never written down, and no trace remains of why an accounting entry was posted the way it was.

I built the [C-Suite](https://enesp4rl4k.github.io/blog/projeler/agentic-cfo/) platform (working name Tiphys in the codebase) to automate the part of this problem that can be disciplined with software. Yet while building the multi-agent system, I realized something: what brings financial software closer to production is not the fluency of the language model, but **knowing when to stop, how it verifies its own work, and how it grows without accumulating debt**.

## No agent grades its own homework

At the core of the platform is a checkpointed CFO pipeline running on LangGraph:

```text
ingest → pnl → cashflow → forecast → anomaly → tax → budget → alert → reconcile → verifier → report
```

The critical decision here is the **independent reconciliation and verification** steps. The agent that produces the cash flow and income statement does not approve its own output; the downstream `reconcile` and `verifier` nodes deterministically re-check balance sheet and income statement identities and flag every number in the narrative text that is not supported by computed figures.

In addition, every run has a confidence score. When the confidence score falls below the `0.80` threshold (`0.75` in the CEO graph), the flow pauses at the `hold_for_review` node and routes to human approval. The interface doesn't just say "low score"; it breaks down and shows exactly which step pulled the score down.

## Data provenance: separating real, estimated, and benchmark

Inside C-Suite, the CFO and Turkish accounting roles (Uniform Chart of Accounts / *Tekdüzen Hesap Planı*, e-Fatura, e-Defter, SMMM / certified public accountant queue) work directly with uploaded bank statements and documents. In other roles such as CEO, Risk, CTO, CMO, CHRO, and COO, however, the user may not have connected the relevant data source yet.

In such cases, even when the system generates an estimated metric, it explicitly separates it using the `data_source` tag (`real`, `estimated`, `benchmark`), displays it with a red badge in the UI, and by rule **does not allow a synthetic or estimated result to automatically trigger another agent**.

## Proportional approval threshold: why a fixed 100,000 TRY doesn't work

One of the most important design changes during development was in the approval thresholds. Initially, the `high_value` rule in the authority matrix was a fixed `100,000 TRY`. Applying the same lira threshold to a company with 2 million TRY in annual revenue and one with 200 million TRY either swamps the founder with trivial items or misses real risk at the larger company.

So inside `services/materiality.py`, I built a **proportional materiality threshold** rule calculated according to the company's own scale:

$$\text{Threshold} = \mathrm{clamp}\Big(\mathrm{round}_{2\text{sf}}\big(0.05 \times \overline{\text{Monthly Outflow}}_{3\text{–}6\text{ mo}}\big),\; 5{,}000,\; 1{,}000{,}000\Big)$$

The calculation takes 5% of the average monthly cash outflow across the last 3 to 6 full months in the ledger, rounds it to two significant figures, and keeps it within `[5,000 TRY, 1,000,000 TRY]`.

**Chart: Proportional approval threshold calculated by annual cash outflow** *(plain Markdown table converted from the MDX `BarChart` component)*

| Annual cash outflow | Approval threshold |
| :--- | ---: |
| 100K (floor) | 5 thousand TRY |
| 2M TRY | 8.3 thousand TRY |
| 200M TRY | 830 thousand TRY |
| 500M (cap) *(highlighted)* | 1,000 thousand TRY |

*Source: Sample thresholds calculated from the 5% average monthly outflow formula in `services/materiality.py`.*

I placed three strict safeguards here:

1. **Never activates silently:** The calculated threshold is first shown as a recommendation; the old rule does not change until the company owner completes `acknowledge`.
2. **Record integrity does not scale:** An unreadable row, currency mismatch, suspected duplicate invoice within a 3-day/31-day window, failed reconciliation, or TMS 24 related-party match always stops for human approval regardless of the amount.
3. **No one approves their own payment:** Permissions for changing payment dates and setting thresholds are separated by role; if a user changes the threshold and immediately approves a pending proposal, the system flags it on the `/onay` screen.

## Architecture debt ratchet: ADR-0007 Ratchet

In a large codebase, simply writing architectural rules into documentation doesn't work; three weeks later, a new feature crosses the boundary in a hurry. Rewriting all legacy files that don't conform to the target architecture overnight also takes months.

Instead, I placed a **shrinking-list ratchet** inside `test_architecture_fitness.py` and `test_architecture_boundaries.py`. For example, 17 rule-violating files over 600 lines and 20 modules imported from nowhere went into the tests as frozen lists:

- If a new file breaks the rule, **the test fails**.
- If an old file on the list is cleaned up and no longer violates the rule, **the test fails again** and requires that entry to be removed from the list.

In other words, the technical debt list can only shrink, never grow. Today, **3,365 backend tests** run covering these architectural boundaries as well.

> **Current limits and open questions** *(converted from the MDX `NotKutusu` component, `tur="varsayim"`)*
>
> Registration, file upload, CFO analysis, double-entry Uniform Chart of Accounts (*Tekdüzen*) journal suggestions, accountant approval, period hash sealing, and the institutionalization index work end to end. However, the system has been tested with synthetic/sample data so far; field validation with a real company's live bank statements and e-Fatura flow is the next stage.
