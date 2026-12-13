# Method 2 | Cognitive walkthrough

Each answer is the evaluator's prediction from the stated evidence. A browser observation of an empty screen does not establish populated behavior.

| Workflow and evidence                                                                      | Understand goal?                           | Identify next action?                | Understand control?                               | Interpret feedback?                                                                                |
| ------------------------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------ | ------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Product search, Chrome empty query result and SearchPage source                            | Product name supplies a concrete goal      | Header search is visible             | Query plus filters narrow scope                   | No matches explained, reset offered                                                                |
| Compare sellers, Chrome and Product.tsx                                                    | Same variant is needed for fair comparison | Look for offers after choosing SKU   | Seller and price distinguish listings             | Availability is provisional until held. Check comprehension in task A                              |
| Add to cart, Chrome and CartContext                                                        | Preserve this seller's offer               | Add from the product page            | Quantity changes the line total                   | Optimistic count may precede server acceptance. Verify final cart                                  |
| Checkout, Chrome conflict and processing fixtures                                          | Buy once at the expected total             | Follow delivery and payment sections | Saved or manual input defines destination         | Conflict now points back to cart. Processing directs a status check                                |
| Tracking, Chrome empty and paid orders plus CustomerOrders plus ShipmentTracker inspection | Find shipment for one order                | Open Orders and select reference     | Identify seller shipment within buyer order       | Empty state links back to shopping. Populated carrier progress needs a fixture                     |
| Merchant stock, Chrome stock fixtures and MerchantInventory                                | Determine sellable units                   | Select Inventory and stock filter    | Adjustment direction and reason require attention | Empty state calls for a listing. Verify a populated adjustment against on-hand and held quantities |

For a repeat review ask the four questions before every action. Record uncertainty and first recovery without coaching. Prioritize confirmation of seller choice, quantity interpretation and uncertainty after payment.

## Recorded browser actions

- At 390 CSS pixels, search with no matches exposed Reset all filters. A product fixture presented the same black variant for INR 15,000 and 15,500. Selecting the cheaper offer sent listingId offer0 with quantity 1 to the intercepted cart endpoint.
- With a Pune address and six-digit PIN, the ready fixture generated one intent request and one attempt. The processing response showed a status check. A separate order fixture displayed TEST123, PAID and INR 15,000. No shipment was attached. Tracking beyond order status remains a source inspection.
- The inventory fixture showed five on hand and three reserved with one non-sellable in the response. Entering 2 and clicking Add sent a quantity of 2 with an adjustment reason. The mock did not persist it.
- Admin merchant filtering by SUBMITTED exposed Clear filters with an empty result. Search, orders, inventory and admin produced document widths of 390 pixels in this viewport. This is one narrow-screen check.
