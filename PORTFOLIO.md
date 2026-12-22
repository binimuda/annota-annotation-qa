# Annota: project presentation
*Draft in your voice. Edit "Why I built it" and "What I learned" so they match your own experience.*

**Overview.** A demo workspace for labelling fictional social media text and checking the quality of those labels.

**Why I built it.** To practise how guidelines, review and reviewer consistency fit together in a working product.

**Problem.** A label alone does not show why it was chosen, whether it was checked, or whether another reviewer would agree.

**Workflow.** Annotate with a reason and confidence, review in QA, compare two reviewers, record why they differ, then report and export.

**Technical decisions.** Local storage keeps the demo free and simple. QA history lives inside each annotation; comparisons are stored separately. Metrics are pure, tested functions. Charts load on demand.

**What I learned.** Every percentage needs a stated denominator, and disagreement is a prompt to improve guidance, not proof of a mistake.

**Next.** Accounts, a database, blind assignment and chance-corrected agreement.
