# Method 1 | Heuristic inspection

Single evaluator using code and scripted Chrome. High means a blocked or potentially misleading purchase, medium means avoidable confusion. These ratings are judgments, not participant data.

| Screen           | Problem and original behavior                        | Rule                         | Severity | Recommendation                               | Change and verification                                                |
| ---------------- | ---------------------------------------------------- | ---------------------------- | -------- | -------------------------------------------- | ---------------------------------------------------------------------- |
| Checkout         | Conflict displayed a successful hold too             | Feedback, closure            | High     | Gate success on reserve result               | Confirmed before and after in Chrome and tested in Vitest              |
| Delivery         | Ignored write error could retain an old address      | Error prevention             | High     | Verify intended snapshot                     | Reject mismatch or write failure, automated rejection test             |
| Delivery         | Missing phone and state filled with unrelated values | Universal usability, control | High     | Require explicit entries                     | Browser exercised IN and suite exercises US                            |
| Payment          | Retry dismissed an error                             | Consistency, control         | Medium   | Match label and effect                       | Submit after decline, Dismiss for details, inspected markup            |
| Payment          | Uncertain outcome could imply no charge              | Feedback, prevention         | High     | Read status before repayment                 | Mock processing in Chrome, timeout in Vitest                           |
| Mobile checkout  | Low contrast in the baseline                         | Universal usability          | Medium   | Darken accent and free-shipping text         | Rechecked failure view only with axe                                   |
| Saved address    | Pointer-centric selection                            | Universal usability          | Medium   | Offer native selection                       | Radio added, assistive technology review pending                       |
| Seller inventory | On-hand and available can be confused                | Reduce memory load           | Medium   | Compare both with a held-stock example       | Existing filter and empty view inspected. Human interpretation pending |
| Admin review     | Wrong merchant decision can be consequential         | Reversal                     | High     | Verify target and decision before submission | Empty filter view checked. Approval reversal not established           |

Retest protocol and limits are in [the improvement log](BEFORE-AFTER-IMPROVEMENTS.md).
