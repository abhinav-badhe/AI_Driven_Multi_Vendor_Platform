# Validation record | 13 December 2026

The baseline is e374543. Final counts combine the last passing suite runs after the relevant changes. The baseline was run before application edits. No hosted transaction or human study was performed.

| Suite         | Baseline | Revised | Command                                                                |
| ------------- | -------: | ------: | ---------------------------------------------------------------------- |
| API           |      963 |     964 | npm run test --workspace apps/api -- --maxWorkers=4                    |
| Web           |      101 |     105 | npm run test --workspace apps/web -- --maxWorkers=4                    |
| Notifications |       68 |      68 | npm run test --workspace apps/notifications-service -- --maxWorkers=4  |
| Python        |       32 |      32 | python -m pytest -q -p no:cacheprovider ml/tests apps/ml-service/tests |
| Total         |     1164 |    1169 | Five new tests                                                         |

Use a test shell with NODE_ENV=test, a disabled provider environment and a disposable loopback database configuration. The API suite injects test databases. Run production builds separately outside the test shell. npm run typecheck, npm run lint and npm run build passed. ESLint reported 148 warnings. Treat warnings as remaining maintenance work. No production benchmark, bank transaction, event delivery guarantee or physical device certification is inferred.

## Regression trail

- apps/api/test/jwt-purpose.test.ts checks library verification, challenge separation and expiration. Notification auth fixtures now calculate independent HMAC signatures. Missing expiry is explicitly rejected. Existing token rotation and merchant isolation tests passed.
- apps/web/test/checkout-payment.test.tsx exercises a conflicting hold, same-key retry, blocked address failure, unsuccessful status lookup and no second attempt. Existing payment tests supply complete US addresses and mock persistence. customer-address-book.test.tsx requires an operation key and immediate synchronization. The first run caught delayed address synchronization. It was restored with visible error handling.
- apps/web/test/customer-back-in-stock.test.tsx repeats product rendering after sign-in. A preliminary fix briefly exposed a false empty state. Conditional loading now protects first load and leaves already-loaded offers visible. Both available and sold-out tests passed.
- apps/api/test/checkout-concurrency.test.ts, inventory-concurrency.test.ts and orders-and-payments.test.ts cover concurrency and duplicate operations in simulated storage. They cannot establish locking performance on hosted PostgreSQL.
- Browser results are in [the walkthrough](usability/COGNITIVE-WALKTHROUGH.md) and [improvement log](usability/BEFORE-AFTER-IMPROVEMENTS.md). The [performance lab](04-PERFORMANCE-SCALABILITY.md) explains sample size and defaults.

## Reproduce the UI checks

Use built assets and an intercepting browser test context. Block nonlocal requests. Stub optional refresh, current actor, cart, catalog and checkout. Use no saved addresses for manual entry. Return a conflict on reservation and check there is no payment form. Repeat with READY, echo the submitted address snapshot, then return a processing attempt. Check the button reads Check payment status. For merchant and admin use independent test roles. A stubbed browser establishes frontend behavior only. The backend tests separately cover persistence and permissions.

## Operational limits

Retry identity lasts for the current mounted checkout. A genuinely new checkout creates a new random key. Intent creation retains its key until a definitive failure or changed commercial operation. Attempt keys distinguish initial and challenge confirmation. Finalization keys derive from the checkout. Pending or uncertain status is checked via GET. If a provider never resolves an intent, stop and reconcile instead of starting a second checkout. A page reload loses in-memory recovery state. No new reconciliation service was introduced.

All diagrams were rendered in Chrome with Mermaid 11. The local browser sessions were closed. No dev server is required for the API timing script.
