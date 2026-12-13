# Improvement loop | Checkout conflict

**Question.** Can the screen claim a hold after the reservation endpoint rejects it?

Method — Chrome via Playwright, 390 × 844 CSS pixels, local built files, external traffic blocked. Intercept HTTP locally. Supply a test buyer, empty saved addresses, a session containing a phone and a 409 reservation response with the same out-of-stock message on both builds. The response data is synthetic. The images are actual browser captures. No humans participated.

| Baseline e374543                                               | Revised working tree                                             |
| -------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![Success and conflict shown together](screenshots/before.png) | ![Conflict and cart recovery only](screenshots/after.png)        |
| Inventory reserved, conflict, retry payment and delivery form  | Checkout unavailable, return to cart and check reservation again |

**Decision and retest.** Only publish a confirmed reservation to the payment form. Repeat the same conflict. The misleading success and payment controls disappeared. The Vitest test repeats the request and checks reuse of its checkout key. A second browser fixture returned PROCESSING after a test intent and one attempt. The page offered a status check. The timeout unit test verifies that checking does not submit another attempt.

**Accessibility loop.** axe-core initially reported three contrast nodes on the original checkout page. The first revised recovery view still had two low-contrast controls and no level-one heading. Darkening the light-theme accent and adding the heading yielded zero reported violations on the final failure view. The new failure screen has fewer elements. This comparison does not establish accessibility of the entire success form.

**Additional finding.** Restoring authentication while displaying the same SKU showed a count of two offers but no prices or add actions. After correcting loading ownership, the same fixture showed both seller prices and posted the selected listing. See customer-back-in-stock.test.tsx.

## Human comparison template

| Task and metric                          | Original version | Revised version | Interpretation and learning effects |
| ---------------------------------------- | ---------------- | --------------- | ----------------------------------- |
| Unassisted completions / attempts        |                  |                 |                                     |
| Median seconds among successful attempts |                  |                 |                                     |
| Errors and hints separately              |                  |                 |                                     |
| Satisfaction distribution                |                  |                 |                                     |
| Observed difficulty and next revision    |                  |                 |                                     |

Do not enter inspection results in participant columns. Retain raw counts, report missing responses and identify repeated participants.
