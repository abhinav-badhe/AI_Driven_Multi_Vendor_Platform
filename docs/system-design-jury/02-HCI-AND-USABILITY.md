# Designing checkout around the buyer

Paths below start at apps/web/src. Read these mappings alongside [the inspection](usability/HEURISTIC-EVALUATION.md). They describe interaction design, without assuming users understood it.

| Shneiderman rule     | Screen and file                                | Observable example                                                                                    |
| -------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Consistency          | Checkout and sign-in, components/ui/button.tsx | Shared variants distinguish primary submission from secondary actions.                                |
| Universal usability  | Checkout, features/checkout/CheckoutPage.tsx   | Named fields, phone input, country and PIN or postal code support keyboard entry and local addresses. |
| Informative feedback | Checkout, components/ui/alert.tsx              | Success uses status, failure uses alert. An unavailable hold offers cart recovery.                    |
| Closure              | CheckoutPage.tsx confirmation                  | Order number, total and order status identify the completed purchase.                                 |
| Error prevention     | CheckoutPage.tsx payment                       | Match the returned address snapshot and block payment during an update.                               |
| Reversal             | CheckoutPage.tsx summary                       | Remove a coupon before payment and inspect the total again.                                           |
| User control         | features/home/Home.tsx                         | Hide or restore suggestions in this view. Close the address dialog with Escape when idle.             |
| Reduce memory load   | CheckoutPage.tsx address and summary           | Saved addresses and item quantities remain beside the decision on wide layouts.                       |

## Norman's action cycle

| Stage          | Phone purchase                           | Interface evidence                                  |
| -------------- | ---------------------------------------- | --------------------------------------------------- |
| Goal           | Obtain a phone within budget             | features/search/SearchPage.tsx query and filters    |
| Intention      | Buy from a specific merchant             | features/catalog/Product.tsx offer list             |
| Specification  | Choose variant, seller and quantity      | Product.tsx listing selection                       |
| Execution      | Add, review delivery and submit          | features/cart/CartContext.tsx and CheckoutPage.tsx  |
| Perception     | Notice the hold or stock error           | CheckoutPage.tsx conditional rendering              |
| Interpretation | Decide whether money may have moved      | A pending intent offers status checking             |
| Evaluation     | Compare total and order number with goal | Confirmation and features/orders/CustomerOrders.tsx |

A retry button that only cleared text widened the gulf of execution. A submit control now requests another attempt after decline, while Dismiss clears a details message. Simultaneous success and failure widened the gulf of evaluation. Holding the session out of the ready view until reservation succeeds removes this contradiction.

## Physical and cognitive factors

On phones the summary can be below the fold. Check scrolling, target separation and keyboard focus with a volunteer. The sticky navigation and labeled actions aid recognition. Dense merchant tables still need motor and zoom testing. During network work the skeleton, busy labels and disabled controls reduce uncertainty. Admin merchant filters and the inventory filter expose empty states. A search projection or scheduled report may lag a command. Verify the authoritative order instead of relying on a chart refresh. The assistant is an agent-style interface with simulated language providers. See [accessibility](05-SECURITY-ACCESSIBILITY-ETHICS.md).
