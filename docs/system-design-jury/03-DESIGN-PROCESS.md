# From tasks to interaction

These are proposed personas and journey hypotheses. No interviews or observation results are asserted.

| Persona and scenario             | Journey through navigation                                                              | Decision or risk                                                                 | Desired feedback                                      |
| -------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Asha, commuter buying by phone   | Home → search → product → cart → checkout → orders                                      | Same SKU, different sellers. Compare price and availability, keep chosen seller. | Show chosen lines, stock conflict or order reference. |
| Ravi, shop owner receiving stock | Seller hub → Inventory → choose listing → enter adjustment and reason → review quantity | Distinguish damaged and held units.                                              | Verify available quantity after a small increase.     |
| Mira, platform reviewer          | Admin → merchants → submitted → inspect details → approve or reject → filter again      | Acting on the wrong business affects a real seller.                              | Verify identity and new state on a test profile.      |

## Four pillars and iteration

1. Guidelines and standards. Apply [STYLE](../STYLE.md), named controls and consistent feedback.
2. Tools and prototypes. Sketch the stock card, build with React and inspect in a mobile viewport.
3. Expert review. Compare checkout against the eight rules and inspect failure states.
4. User testing. Run the consent-based tasks and repeat after a change.

In the software lifecycle, convert observations into acceptance checks, sketch alternatives, implement one change, test it in isolation, then compare evidence. This iteration connects the stock conflict to a screenshot and regression test. The human comparison is pending.

## Field kit

Ask in context with permission. How do you choose between sellers? Which quantity do you trust? How do you record a damaged item? When do you consider an order paid? What would you do after a timeout? How do you verify a shop before approval? Which information should stay private?

For participatory design, invite a seller to draw the quantities they use on a blank stock card for five minutes. Spend five minutes comparing the current view and sketch. Agree on one label and test it with a second person. Record disagreement.

Ethnographic observation template — date, consent, anonymous role, device, setting, interruptions, goal, action sequence, artifact consulted, hesitation, workaround, verbatim comment with permission, observer interpretation, alternative explanation, follow-up. Keep inference separate from visible action.

## Interaction choices

Cart quantity controls directly manipulate line state. Category and sign-in menus constrain choice. Address forms make required data explicit. Command interaction is available to technical operators through npm and HTTP clients. The shopping assistant accepts natural language. Cards, confirmation views and skeletons reuse familiar patterns. Inter supports labels and tabular amounts, teal marks primary actions, borders group related choices. Labels supplement color.

Responsive CSS rearranges the search bar and grid. The sidebar becomes a drawer at a breakpoint. Adaptive design could select a different interaction model for a kiosk, with larger targets and session clearing. There is no kiosk edition. Country entry and six-digit Indian PIN checks coexist with non-Indian postal strings. Currency formatting follows the order currency. Translation remains outside this iteration.

## GOMS and KLM

GOMS goal — add the desired phone. Operators — scan, point, click and read. Method — find product, select SKU, compare offers, add and verify cart. Selection rule — use the lowest acceptable available listing of that SKU, otherwise choose another offer or defer.

Keystroke-level estimate for an experienced signed-in customer starting with a ready checkout, correct saved address and preselected method. Inspect total, point at Pay, click and wait for confirmation. Assuming mental preparation M = 1.35 s, pointing P = 1.10 s and click K = 0.20 s, M + P + K = 2.65 s plus system response R. This is a hypothetical operator estimate. Reading details, extra authentication, touch devices and recovery change the task.
