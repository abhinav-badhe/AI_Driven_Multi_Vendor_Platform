# VendorSphere | System Design 2304411T

MIT Academy of Engineering, Alandi, Pune. B.Tech Computer Engineering. Final jury, 90 marks. Review baseline e374543, 13 December 2026. Sources include all nine guide pages, the course syllabus revision 2.0, the three-page rubric, [README](../../README.md), [STYLE](../STYLE.md), [ADRs](../adr) and current code. The guide and migration designs are review inputs.

## Implementation checklist

1. Keep the modular core, outbox, optional services and existing stock and tenant controls.
2. Replace both digest verifiers and separate token purposes.
3. Reproduce and fix checkout feedback, shipping and payment retries.
4. Split routes and measure.
5. Retest, map the six units and prepare human evaluation.

## Evidence index

Verification means the specific inspection, test or rendering below. It does not imply an operational cloud integration.

| Unit | Status                       | Scope and evidence                                                                                                                                                                                     | Demonstrate                                                                 |
| ---- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| 1    | IMPLEMENTED AND VERIFIED     | [Requirements, system types, layers, client/server, modular core, modeling, DDD, availability trade-offs and compensation](01-SYSTEM-ARCHITECTURE.md). apps/api/src/app.ts and inventory-repository.ts | Trace a two-store cart through diagrams 1?10.                               |
| 1    | DOCUMENTED THEORY            | Full microservices, event sourcing versus CRUD, WebSockets versus REST                                                                                                                                 | Compare outbox and authoritative tables.                                    |
| 1    | IMPLEMENTED BUT NOT VERIFIED | Optional live service topology, apps/notifications-service and apps/ml-service                                                                                                                         | Show provider selection and process boundaries without claiming deployment. |
| 2    | IMPLEMENTED AND VERIFIED     | [HCI, ergonomics, Norman, eight rules, cognitive load, feedback, real-time versus batch and assistant](02-HCI-AND-USABILITY.md). CheckoutPage.tsx                                                      | Compare failed reservation screens.                                         |
| 3    | DOCUMENTED THEORY            | [Four pillars, hypothetical personas, scenarios, journey maps, iterative SDLC, GOMS, KLM, adaptive kiosk](03-DESIGN-PROCESS.md)                                                                        | Walk through the buyer estimate.                                            |
| 3    | IMPLEMENTED AND VERIFIED     | Responsive navigation, visual patterns, form filling, menus, cart manipulation, commands, language and locale limits. CustomerLayout.tsx, Product.tsx                                                  | Show mobile seller offers and country entry.                                |
| 3    | REQUIRES HUMAN PARTICIPATION | Contextual inquiry, ethnography and participatory sketch                                                                                                                                               | Use the Unit 3 field kit.                                                   |
| 4    | IMPLEMENTED AND VERIFIED     | [Caching, profiling, query review, async work and local measurements](04-PERFORMANCE-SCALABILITY.md). client.ts, cache-helper.ts, measure.mts                                                          | Run the local script and compare Vite entries.                              |
| 4    | IMPLEMENTED AND VERIFIED     | [Heuristics](usability/HEURISTIC-EVALUATION.md), [walkthrough](usability/COGNITIVE-WALKTHROUGH.md) and [improvement loop](usability/BEFORE-AFTER-IMPROVEMENTS.md)                                      | Show the before and after captures together.                                |
| 4    | DOCUMENTED THEORY            | Horizontal and vertical scaling, balancing, CDN, edge, information architecture, surveys, expert review, A/B, heatmaps and analytics                                                                   | Explain which method answers which question.                                |
| 4    | REQUIRES HUMAN PARTICIPATION | [Think aloud](usability/THINK-ALOUD-TESTING.md), [questionnaire](usability/USER-FEEDBACK-QUESTIONNAIRE.md), [CSV](usability/USABILITY-RESULTS.csv)                                                     | Consent, observe, revise, repeat and summarize actual results.              |
| 5    | IMPLEMENTED AND VERIFIED     | [JWT, RBAC, secure forms, audits, privacy, WCAG sample and responsible recommendations](05-SECURITY-ACCESSIBILITY-ETHICS.md). token-service.ts, token-verifier.ts, Home.tsx                            | Show purpose separation tests, keyboard dialog and contrast retest.         |
| 5    | DOCUMENTED THEORY            | GDPR, HIPAA, OAuth 2.0, common web security risks, consent and ethical personalization                                                                                                                 | Explain data minimization and limits.                                       |
| 5    | OPTIONAL FUTURE ENHANCEMENT  | Broader assistive technology audit and persistent personalization preferences                                                                                                                          | Contrast local hiding with account-wide controls.                           |
| 6    | IMPLEMENTED AND VERIFIED     | [Factory, observer, pub/sub, cached configuration, injection, repository, service, integration, Context, local state, SOLID and scheduling](06-LLD-AND-DESIGN-PATTERNS.md)                             | Trace one of nine screens to storage.                                       |
| 6    | DOCUMENTED THEORY            | Strict Singleton, Redux, Cron and Airflow alternatives                                                                                                                                                 | Compare with getConfig, CartProvider and timers.                            |

## Finish the rehearsal

1. Review [test results](07-TESTING-RESULTS.md) and the exact file inventory below.
2. Complete the volunteer study. Keep personal information out of the report.
3. Rehearse the [nine-minute demo](08-LIVE-DEMO-GUIDE.md), prepare slides and a formal report separately, then review [all six criteria](09-FINAL-GAP-ANALYSIS.md).

## File inventory

Modified tracked files relative to e374543

- `apps/api/package.json`
- `apps/api/src/modules/identity/internal/token-service.ts`
- `apps/notifications-service/package.json`
- `apps/notifications-service/src/auth/token-verifier.ts`
- `apps/notifications-service/test/auth-boundary.test.ts`
- `apps/notifications-service/test/http-api.test.ts`
- `apps/web/src/features/catalog/Product.tsx`
- `apps/web/src/features/checkout/CheckoutPage.tsx`
- `apps/web/src/features/checkout/api/checkout.ts`
- `apps/web/src/features/customer/components/AddressFormModal.tsx`
- `apps/web/src/features/home/Home.tsx`
- `apps/web/src/index.css`
- `apps/web/src/routes/index.tsx`
- `apps/web/test/checkout-payment.test.tsx`
- `apps/web/test/customer-address-book.test.tsx`
- `apps/web/test/customer-back-in-stock.test.tsx`
- `package-lock.json`

Created files relative to the repository root

- `apps/api/test/jwt-purpose.test.ts`
- `docs/system-design-jury/00-MASTER-CHECKLIST.md`
- `docs/system-design-jury/01-SYSTEM-ARCHITECTURE.md`
- `docs/system-design-jury/02-HCI-AND-USABILITY.md`
- `docs/system-design-jury/03-DESIGN-PROCESS.md`
- `docs/system-design-jury/04-PERFORMANCE-SCALABILITY.md`
- `docs/system-design-jury/05-SECURITY-ACCESSIBILITY-ETHICS.md`
- `docs/system-design-jury/06-LLD-AND-DESIGN-PATTERNS.md`
- `docs/system-design-jury/07-TESTING-RESULTS.md`
- `docs/system-design-jury/08-LIVE-DEMO-GUIDE.md`
- `docs/system-design-jury/09-FINAL-GAP-ANALYSIS.md`
- `docs/system-design-jury/diagrams/01.svg`
- `docs/system-design-jury/diagrams/02.svg`
- `docs/system-design-jury/diagrams/03.svg`
- `docs/system-design-jury/diagrams/04.svg`
- `docs/system-design-jury/diagrams/05.svg`
- `docs/system-design-jury/diagrams/06.svg`
- `docs/system-design-jury/diagrams/07.svg`
- `docs/system-design-jury/diagrams/08.svg`
- `docs/system-design-jury/diagrams/09.svg`
- `docs/system-design-jury/diagrams/10.svg`
- `docs/system-design-jury/measure.mts`
- `docs/system-design-jury/usability/BEFORE-AFTER-IMPROVEMENTS.md`
- `docs/system-design-jury/usability/COGNITIVE-WALKTHROUGH.md`
- `docs/system-design-jury/usability/HEURISTIC-EVALUATION.md`
- `docs/system-design-jury/usability/THINK-ALOUD-TESTING.md`
- `docs/system-design-jury/usability/USABILITY-RESULTS.csv`
- `docs/system-design-jury/usability/USER-FEEDBACK-QUESTIONNAIRE.md`
- `docs/system-design-jury/usability/screenshots/after.png`
- `docs/system-design-jury/usability/screenshots/before.png`
