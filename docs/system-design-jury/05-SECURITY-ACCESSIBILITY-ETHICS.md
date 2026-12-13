# Identity, inclusion and responsible design

## Trace a sign-in

Read apps/api/src/modules/identity/internal/{identity-service,token-service,password-hasher}.ts, http/identity-routes.ts relative to apps/api/src, and apps/notifications-service/src/auth/token-verifier.ts.

- Authentication checks scrypt password hashes, email verification, account state and optional TOTP or recovery code. The temporary challenge has a separate purpose and five-minute life. Password forms mask entry. Do not display codes or bearer tokens during the demo.
- The old signature was a digest of concatenated values. Both services now use jsonwebtoken with HS256 pinned. The signing service includes subject, tenant, role, issued time, expiry and unique ID. Verification requires expiry, identity fields and the correct token type. Access and temporary tokens cannot substitute for one another. Expired and legacy signatures fail closed.
- For a future release update both consumers together. A valid opaque refresh cookie can obtain a new access token from the main API. Otherwise sign in again. Restart any pending legacy two-factor challenge. Refresh hashes, rotation, reuse detection, family revocation and HttpOnly cookie settings are unchanged.
- Authorization combines active membership, RBAC and object ownership. Compare two stores with apps/api/test/merchant-flow-isolation.test.ts. The standalone verifier validates signed claims without live membership queries. Revocation visibility can therefore lag until expiry.
- Validation and audit. The checkout route resolves saved addresses under the actor and validates manual snapshots. Browser confirmation is an additional UI gate. It does not guarantee every direct API caller supplies an address. Security events support investigation. Check redaction before recording logs. Never include customer PII in evaluation files.

## WCAG-oriented inspection

| Principle      | Work and evidence                                                                                                                                                                                                        | Remaining check                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Perceivable    | Darker light-theme accent. Redundant thumbnail next to a named product uses empty alt. Status text accompanies color. Chrome/axe comparison in the improvement log.                                                      | Inspect meaningful catalog image descriptions, dark mode and 200% zoom across all portals.                                                                             |
| Operable       | Keyboard Tab reached the brand link. index.css includes focus and reduced-motion rules. Saved delivery selection uses a native radio. Address and bank dialogs use native modal behavior with Escape handling when idle. | Escape closed the address dialog and returned focus to a button in Chrome. Verify other dialogs, long forms, motor target sizes and full keyboard journeys with users. |
| Understandable | Labeled country, state and phone inputs. Stock conflict gives recovery. Payment status check avoids ambiguous retries.                                                                                                   | Validate terminology with local buyers.                                                                                                                                |
| Robust         | Named dialogs, live alert/status semantics and native fields expose state to assistive software.                                                                                                                         | Listen with a screen reader and check reading order after navigation.                                                                                                  |

This is a targeted review, with no WCAG certification. Accessibility also includes sufficient time to interpret a hold before expiry and reducing memory demands for users with cognitive limitations.

## Ethics and syllabus comparisons

Addresses and phone numbers serve fulfillment. Collect the minimum and use anonymous observation records with consent. Shopping activity, purchase history and co-purchases can influence ranking. Home offers a reversible hide control for this page. It stops displaying suggestions locally and does not delete history, revoke tracking consent or disable server processing. Avoid personalization on shared screens without informed choice. Neither scores nor generated training samples establish actual customer intent. Anomaly signals require human review. Inspect the model source and validation split before explaining accuracy.

Avoid dark patterns such as unearned urgency or guarantees about unknown charges. Distinguish gross totals, payment confirmation and actual settlement. Treat untrusted text as data, validate inputs server-side, scope object access and guard cookie actions against cross-site requests. These are defensive design topics, with no claim of comprehensive security testing.

OAuth 2.0 is delegated authorization. VendorSphere uses its own sign-in flow. GDPR is a privacy framework useful for discussing purpose limitation, access and retention. HIPAA is a US health-information example for a healthcare case study. No OAuth deployment or legal compliance determination is asserted.
