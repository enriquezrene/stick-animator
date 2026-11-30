Read .tasks/todo/$1 and implement only Step $2 from the Plan section, following existing patterns and repository conventions.

## Membership and subscription reference (required)

Whenever the work touches memberships, subscriptions, payments, gift codes, pauses or entitlements, first read `.claude/Membership_System_Definitions__Transitions.pdf`. It is the source of truth for how the system works: the membership types (Lifetime, Expiring, Active Subscription, Cancelled Subscription), the states a student can be in and every allowed transition with who can trigger it. The Read tool cannot render PDFs in this repo (poppler is not installed), so print its text (10 pages, about 16k characters) with:

```
python3 -I -c "from pypdf import PdfReader; print('\n'.join(p.extract_text() for p in PdfReader('.claude/Membership_System_Definitions__Transitions.pdf').pages))"
```

If `pypdf` is missing, tell the user instead of working from memory.

Vocabulary to use in every file you write: a **Membership** is the access a student has (at most one per student, replaced on every change and recorded in the Membership Change Log). A **Subscription** is the recurring billing arrangement that mirrors Braintree. A **Payment** is one transaction and is the input of a membership transition. "No membership" is the absence of a row, only before the first grant. Lapsing (an Expiring or Cancelled Subscription membership past its date, or an Active Subscription beyond the grace period) is never a transition: the row stays and access is a date check. Family Lifetime is a Gift Code Bundle: each code grants Lifetime access when redeemed.

Before editing membership or subscription code:
- Re-check the step against the transition tables of the document. If the plan contradicts the document, or the code needs a transition that the document does not list, stop and ask the user instead of choosing.
- Keep the invariants: one membership per student that is replaced and never deleted, a Membership Change Log entry for every transition, a Payment as the input of a purchase transition, no direct edits of membership fields for parent flows, and access lapsing as a date check and never as a transition.
- Use the vocabulary above in names and comments, and follow `.claude/commands/add-comments.md` for the comments.
