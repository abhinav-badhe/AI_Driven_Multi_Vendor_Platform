# VendorSphere | System architecture

**Problem.** One customer compares seller-specific offers for a SKU. Preserve a single total while protecting each store's stock, permissions and fulfillment. In the example, INR 15,000 plus two units at 1,200 gives 17,400 gross. Verify the two seller subtotals, rejection of competing holds and tenant isolation.

**Requirements gathering.** Derive tasks from the three portals, validate with the proposed inquiry in Unit 3 and trace to Unit 6. Functional requirements include sign-in, offer search, cart edits, reservation, payment, order splitting, shipment tracking, returns and reporting. Quality requirements include reliable retries, responsive reads, accessible recovery, scoped access and maintainable module boundaries. There is no measured availability guarantee.

**Why this structure?** The client-server boundary is React to Fastify over HTTP. Layers inside Fastify separate route validation, business services and repositories. ADRs 0007 and 0013 through 0020 explain local coordination. One modular monolith simplifies order transactions but shares release and failure scope. The optional services distribute work at the cost of network failure and configuration. Their existence does not prove independent hosting. See [wiring](../../apps/api/src/app.ts) and [decisions](../adr).

**Domain language.** Catalog owns products and SKUs. Merchant listings associate a seller with a SKU. Inventory owns holds. Orders own price snapshots. These bounded contexts use shared identifiers and different models of the same purchase. This is strategic domain-driven design in practice.

**Failure boundaries.** PostgreSQL conditionally increments reserved quantity only if on-hand minus reserved minus non-sellable covers the request. Checkout attempts compensation by releasing earlier holds when a later one fails. Check expiry and logs if release fails. Orders and outbox writes commit together. Provider calls and subsequent consumption are separate. Consumers use receipts on redelivery. Search can lag. The authoritative tables support CRUD. Event sourcing would reconstruct authoritative state from events. REST fits request/response commands. WebSockets could push updates but require connection management and reconnect handling.

The views below describe code paths. Diagrams 3, 5, 6 and 10 reuse the repository README. Use cases use actor-to-goal notation. The deployment view shows configured routing and optional runtimes, without asserting provider availability. Both order types have the transition map in OrderService. The normal checkout creates paid records directly.

## 1. System context

[Open scalable diagram](diagrams/01.svg)

```mermaid
flowchart LR
 Buyer -->|Compare and buy| VS[VendorSphere]
 Merchant -->|Manage offers and ship| VS
 Administrator -->|Approve and review| VS
 VS --> Payment[Payment adapter]
 VS --> Carrier[Carrier adapter]
 VS --> Notifications[Delivery channels]
 VS <--> WhatsApp[Optional WhatsApp adapter]
```

## 2. Use cases

[Open scalable diagram](diagrams/02.svg)

```mermaid
flowchart LR
 C[Customer] --> Search([Compare seller offers])
 C --> Buy([Buy across stores])
 C --> Return([Track and return])
 M[Merchant] --> Stock([Adjust stock])
 M --> Ship([Fulfill own orders])
 A[Administrator] --> Approve([Review merchants])
 A --> Audit([Inspect audit log])
 Buy --> Hold([Reserve inventory])
 Buy --> Pay([Confirm payment])
```

## 3. High-level architecture

[Open scalable diagram](diagrams/03.svg)

```mermaid
flowchart TB
    Browser["Browser · React storefront and dashboards"] --> Proxy["Vite or Vercel /api rewrite"]
    Proxy --> API["Fastify API · identity, validation and routing"]
    API --> Commerce["Catalog, offers, inventory, checkout and orders"]
    API --> Ops["Payments, shipping, returns and ledger"]
    API --> Reads["Search, reports and recommendations"]
    API --> Assistant["Chat, retrieval and WhatsApp tools"]
    Assistant --> Commerce
    Commerce --> DB[(PostgreSQL)]
    Ops --> DB
    Reads --> DB
    API -. cache and rate limits .-> Redis[(Redis)]
    DB --> Relay["Outbox relay and consumers"]
    Relay --> Reads
    Relay --> Notify["Notification module or HTTP service"]
    Notify -. email .-> Resend["Resend"]
    Reads --> Models["ML jobs and feature preparation"]
    Models --> Python["Local Python training and inference"]
    Models -. optional inference .-> FastAPI["FastAPI prediction service"]
    Python --> Artifacts["Joblib artifacts"]
    FastAPI --> Artifacts
    Models --> DB
```

## 4. Low-level classes

[Open scalable diagram](diagrams/04.svg)

```mermaid
classDiagram
 class CheckoutService {
 +createCheckoutSession()
 +setShippingAddress()
 +reserveCheckoutInventory()
 }
 class InventoryRepository {
 +atomicReserve()
 +atomicRelease()
 }
 class PaymentService {
 +createPaymentIntent()
 +createPaymentAttempt()
 }
 class OrderService {
 +createOrderFromCheckout()
 }
 CheckoutService --> CheckoutRepository
 CheckoutService --> IInventoryService
 InventoryService ..|> IInventoryService
 InventoryService --> InventoryRepository
 PaymentService --> PaymentRepository
 OrderService --> OrderRepository
 OrderService --> CheckoutRepository
```

## 5. Entity relationships

[Open scalable diagram](diagrams/05.svg)

```mermaid
erDiagram
    USERS ||--o{ TENANT_MEMBERSHIPS : holds
    TENANTS ||--o{ TENANT_MEMBERSHIPS : scopes
    TENANTS ||--o| MERCHANT_PROFILES : owns
    CATEGORIES ||--o{ PRODUCTS : groups
    PRODUCTS ||--o{ PRODUCT_SKUS : defines
    PRODUCT_SKUS ||--o{ MERCHANT_LISTINGS : offered_as
    TENANTS ||--o{ MERCHANT_LISTINGS : sells
    MERCHANT_LISTINGS ||--o| INVENTORY_ITEMS : stocks
    INVENTORY_ITEMS ||--o{ INVENTORY_RESERVATIONS : holds
    INVENTORY_ITEMS ||--o{ INVENTORY_MOVEMENTS : records
    CARTS ||--o{ CART_ITEMS : contains
    MERCHANT_LISTINGS ||--o{ CART_ITEMS : selected_for
    CARTS ||--o{ CHECKOUT_SESSIONS : starts
    CHECKOUT_SESSIONS ||--o{ CHECKOUT_ITEMS : snapshots
    CHECKOUT_SESSIONS ||--o| CUSTOMER_ORDERS : finalizes
    CUSTOMER_ORDERS ||--|{ SELLER_ORDERS : splits_into
    SELLER_ORDERS ||--|{ ORDER_ITEMS : contains
    SELLER_ORDERS ||--o{ SHIPMENTS : fulfills
    SHIPMENTS ||--|{ SHIPMENT_ITEMS : contains
    ORDER_ITEMS ||--o{ RETURN_ITEMS : references
    PAYMENT_INTENTS ||--o{ PAYMENT_ATTEMPTS : tracks
    PAYMENT_INTENTS ||--o{ PAYMENT_REFUNDS : refunds
    FINANCIAL_TRANSACTIONS ||--|{ LEDGER_ENTRIES : posts
    FINANCIAL_ACCOUNTS ||--o{ LEDGER_ENTRIES : receives
```

## 6. Checkout sequence

[Open scalable diagram](diagrams/06.svg)

```mermaid
sequenceDiagram
    actor Buyer
    participant Web as React checkout
    participant API as Fastify services
    participant DB as PostgreSQL
    participant Pay as Payment provider
    participant Jobs as Event consumers
    Buyer->>Web: Choose seller offers and quantities
    Web->>API: Create checkout from cart
    API->>DB: Save checkout and item snapshots
    Web->>API: Set address, apply coupon if supplied, reserve
    API->>DB: Check prices and hold available stock
    alt Any line fails validation or reservation
        API->>DB: Release acquired holds and record failure
        API-->>Web: Return a checkout error
    else Ready to pay
        Web->>API: Create payment intent and submit attempt
        API->>Pay: Process selected payment method
        Pay-->>API: Success, further action or failure
        opt Additional action required
            API-->>Web: Request authentication
            Web->>API: Submit confirmation
        end
        opt Payment attempt succeeds
            Web->>API: Finalize checkout with intent ID
            API->>DB: Commit buyer order, seller orders, items, redemption and events
            API->>DB: Consume holds, link intent and clear cart
            API-->>Web: Return order confirmation
            Jobs->>DB: Process committed events and refresh derived data
        end
    end
```

## 7. Checkout activity

[Open scalable diagram](diagrams/07.svg)

```mermaid
flowchart TD
 Cart --> Snapshot --> Reserve
 Reserve -->|Failed| Release[Attempt release of earlier holds]
 Release --> Cart
 Reserve -->|Held| Address
 Address -->|Mismatch| Address
 Address -->|Confirmed| Pay
 Pay -->|Decline| Address
 Pay -->|Unknown| Check[Read existing intent]
 Check -->|Pending| Check
 Check -->|Failed| Address
 Check -->|Paid| Finalize
 Pay -->|Paid| Finalize
 Finalize --> Confirmation
```

## 8. Deployment

[Open scalable diagram](diagrams/08.svg)

```mermaid
flowchart TB
 Browser --> Web[Vercel static web and API rewrite]
 Web --> API[Render Fastify process]
 API --> DB[(PostgreSQL)]
 API -. optional .-> Cache[(Redis)]
 API --> Local[Python subprocess when configured]
 API -. optional HTTP .-> Notify[Fastify notifications]
 Notify --> NDB[(Notification schema)]
 API -. optional HTTP .-> Infer[FastAPI inference]
 Local --> Files[Joblib artifacts]
 Infer --> Files
```

## 9. Order states

[Open scalable diagram](diagrams/09.svg)

```mermaid
stateDiagram-v2
 [*] --> PAID : createOrderFromCheckout
 PENDING_PAYMENT --> PAID
 PENDING_PAYMENT --> CANCELLED
 PAID --> PROCESSING
 PAID --> CANCELLED
 PROCESSING --> COMPLETED
 PROCESSING --> CANCELLED
 COMPLETED --> [*]
 CANCELLED --> [*]
```

## 10. Event delivery

[Open scalable diagram](diagrams/10.svg)

```mermaid
flowchart LR
    Write["Business change"] --> Tx["Database transaction"]
    Tx --> Rows["Domain rows"]
    Tx --> Outbox["outbox_events"]
    Outbox --> Relay["Periodic relay"]
    Relay --> Transport["Local event transport or HTTP adapter"]
    Transport --> Consumers["Search, orders, analytics, recommendations, notifications and stock alerts"]
    Consumers --> Receipts["Consumer receipts"]
    Receipts --> Retry["Retry or quarantine failed work"]
```
