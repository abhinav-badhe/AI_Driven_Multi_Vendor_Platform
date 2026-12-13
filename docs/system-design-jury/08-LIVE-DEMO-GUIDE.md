# Nine-minute demonstration

Use an isolated database, verified test accounts in separate browser profiles, mock channels and two pre-approved merchants. Confirm the selected API host privately. Avoid opening provider payment dialogs. Prepare one phone at INR 15,000 from A and two headsets at INR 1,200 each from B. If fixtures or account access are unavailable, use the tests and saved evidence and identify them as such.

| Time      | Demonstration                                           | Point to make                                                                                     |
| --------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 0:00–0:45 | State buyer, merchant and admin objectives              | One total, independent stock, isolated fulfillment.                                               |
| 0:45–2:00 | Show diagrams 3, 5 and 8                                | Trace React, API and PostgreSQL. Explain optional services.                                       |
| 2:00–3:45 | Compare offers, add lines, inspect checkout             | Show INR 17,400 and the chosen address. Use only a test payment.                                  |
| 3:45–4:45 | Inspect seller A and admin filters                      | A owns one portion. Admin oversees both. Hide sensitive fields.                                   |
| 4:45–5:45 | Show the concurrency test and diagram 7                 | Five on hand minus three reserved and one damaged leaves one. Explain release on partial failure. |
| 5:45–7:15 | Open the two checkout screenshots and walkthrough       | Explain feedback and the two inspection methods. State exactly what volunteers have completed.    |
| 7:15–8:15 | Show production entry size, local timings and JWT tests | Distinguish simulated workloads from capacity.                                                    |
| 8:15–9:00 | Show one model's dataset source and conclude            | Revisit three objectives and state limitations.                                                   |

## Viva prompts

**Why one core?** Local coordination simplifies transactions. Optional services introduce independent failures.

**Lost payment response?** Query the intent. Finalize a confirmed success using the order key. Avoid a blind second payment.

**What survives a crash?** Committed rows and outbox survive. An in-memory subscriber or client retry reference may be lost.

**Why two evaluations?** Inspection checks principles. Walkthrough predicts where actions and outcomes are hard to infer. Human experience still needs direct observation.

**Can accuracy establish business value?** Inspect labels, data source, baseline and later outcomes. Generated examples alone cannot answer that question.

Close the local processes after rehearsal. Time the talk and keep the scalable diagrams open offline.
