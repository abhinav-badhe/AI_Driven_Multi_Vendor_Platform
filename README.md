# VendorSphere | AI-Driven Multi-Vendor Predictive Commerce Platform

[Storefront](https://ai-driven-multi-vendor-platform.vercel.app/) | [API health](https://commerce-api-3h43.onrender.com/health) | [Deployment](#deployment) | [System design evidence](docs/system-design-jury/00-MASTER-CHECKLIST.md) | [CI runs](https://github.com/abhinav-badhe/AI_Driven_Multi_Vendor_Platform/actions/workflows/ci.yml)

A marketplace where several merchants can sell the same product, customers can compare offers and check out across stores, and each merchant can manage its own stock and orders. The platform also turns commerce records into sales reports, product recommendations, demand forecasts, stockout estimates, purchase propensity scores and order anomaly flags.

## Contents

1. [A purchase across two stores](#a-purchase-across-two-stores)
2. [Features by role](#features-by-role)
3. [System architecture](#system-architecture)
4. [Database design](#database-design)
5. [Checkout, payments and fulfillment](#checkout-payments-and-fulfillment)
6. [Search, events and reporting](#search-events-and-reporting)
7. [Recommendations](#recommendations)
8. [Predictive machine learning](#predictive-machine-learning)
9. [Assistant and WhatsApp](#assistant-and-whatsapp)
10. [Authentication and isolation](#authentication-and-isolation)
11. [Run locally](#run-locally)
12. [Optional services and integrations](#optional-services-and-integrations)
13. [API guide](#api-guide)
14. [Testing and operations](#testing-and-operations)
15. [Deployment](#deployment)
16. [Presentation and exam guide](#presentation-and-exam-guide)

## A purchase across two stores

Suppose two sellers offer the same black, 128 GB phone. A shopper selects the cheaper phone offer and adds headphones from another seller. These numbers illustrate the data model.

| Cart line           | Seller | Quantity | Unit price | Line total |
| ------------------- | ------ | -------: | ---------: | ---------: |
| Black phone, 128 GB | A      |        1 |    ₹15,000 |    ₹15,000 |
| Headphones          | B      |        2 |     ₹1,200 |     ₹2,400 |

With no discounts or additional charges, the customer sees **one ₹17,400 order**. Seller A receives a ₹15,000 seller order. Seller B receives a ₹2,400 seller order. Each ships its own items. The phone offered by the other seller retains its own price and available stock.

The API represents listing and order amounts in minor currency units. For INR, ₹17,400 is `1740000` paise. An order line carries a snapshot of what was purchased, so later changes to catalog content or listing prices do not redefine that purchase.

### Terms used throughout the project

| Term                     | Meaning in this example                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Tenant                   | The account boundary for a customer, merchant or the platform. A membership connects a user to that boundary with a role.                 |
| Product                  | The shared catalog description of the phone.                                                                                              |
| Stock keeping unit (SKU) | A specific variant, such as the black phone with 128 GB storage.                                                                          |
| Listing                  | One merchant's offer for that SKU, including its price and selling status. Two merchants can have different listing IDs for the same SKU. |
| Reservation              | A temporary hold against the selected listing's inventory during checkout.                                                                |
| Payment intent           | A record of the amount and currency due for the checkout. Each attempt records a submission against that intent.                          |
| Seller order             | The group of purchased lines one merchant is responsible for fulfilling.                                                                  |
| Settlement               | The calculation of what a merchant is owed after commission, refunds and adjustments.                                                     |

## Features by role

The [router](apps/web/src/routes/index.tsx) defines the screens. The [access policy](apps/api/src/modules/identity/rbac/policy.ts) and service-level ownership checks control data access.

### Visitors and customers

| Area                     | What the implementation supports                                                                                                                                                                                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Storefront and discovery | Promotional banners, category navigation, product grids, keyword search, filters, sorting and pagination. Product pages show variants, seller offers, prices and availability.                                                                                          |
| Sign-in and profile      | The header dropdown offers User and Merchant. Customers can register, verify email, request another verification link, reset a password, manage two-factor authentication, and edit notification preferences.                                                           |
| Saved items              | Add or remove wishlist items, move an available item to the cart, subscribe to back-in-stock notices and cancel subscriptions. Product views can establish price watches. Customers can inspect and remove watches.                                                     |
| Cart and checkout        | Add a specific seller's listing, change quantity, remove or clear lines, select a delivery address, apply or remove a coupon, reserve stock, submit payment and see confirmation. The cart UI applies optimistic changes and protects newer edits from older responses. |
| After purchase           | View order details, track shipments, request returns for eligible delivered quantities, follow return progress and submit product reviews. Review records support purchase verification and moderation.                                                                 |
| Personalized discovery   | Signed-in users can receive ranked recommendations. The storefront also includes a chat panel for product and order questions.                                                                                                                                          |

Screen entry points include [Home](apps/web/src/features/home/Home.tsx), [Product](apps/web/src/features/catalog/Product.tsx), [Cart](apps/web/src/features/cart/CartContext.tsx), [Checkout](apps/web/src/features/checkout/CheckoutPage.tsx), [Orders](apps/web/src/features/orders/CustomerOrders.tsx) and [Account](apps/web/src/features/auth/AccountPage.tsx).

### Merchants

The [seller hub](apps/web/src/features/merchant/MerchantDashboard.tsx) starts at `/merchant`. It summarizes gross order value, active listings, sellable units, open orders, account balances and recent orders.

- **Onboarding and settings.** Create a business profile, edit store details and submit the profile for review. The platform tracks verification state.
- **Listings.** Work with catalog products and SKUs, create seller offers, edit pricing and change listing status. The detailed listing view joins product information and stock so sellers can identify merchandise by name.
- **Inventory.** Inspect on-hand, reserved and available quantities. Increase or decrease stock, adjust non-sellable quantities through the API and inspect movement records.
- **Orders and logistics.** Work with the merchant's portion of a purchase, update fulfillment progress, manage shipments and tracking, and process eligible returns.
- **Customer feedback and pricing.** Review the store's product feedback and manage merchant promotions with discount values, product or category targeting and validity rules.
- **Finance and analysis.** Inspect balances, ledger entries, sales and product reports, operational summaries, model jobs, prediction results and retraining controls.

[Merchant screens](apps/web/src/features/merchant) · [Merchant API client](apps/web/src/features/merchant/api/merchant.ts) · [Shared analytics dashboard](apps/web/src/features/analytics/AnalyticsDashboard.tsx)

### Platform administrators

The administrator enters `/admin` directly. The public sign-in dropdown has no administrator option. After authentication the [admin dashboard](apps/web/src/features/admin/AdminDashboard.tsx) shows marketplace activity, merchant verification counts, listings, orders and account information.

| Responsibility             | Screens and operations                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Access and governance      | Inspect users, roles, active status and authentication audit records. Review merchant submissions and approve or reject profiles. |
| Marketplace                | Manage categories, products and SKUs. Inspect seller listings and inventory across the marketplace. Moderate reviews.             |
| Campaigns                  | Manage promotional banners and platform promotions. Inspect promotion analytics.                                                  |
| Transactions               | Inspect customer orders, payment activity, refunds, financial summaries and settlement runs.                                      |
| Operations                 | Inspect outbox events and notifications, retry failed work, rebuild search or recommendations, and run the price-alert sweep.     |
| Intelligence and messaging | Review analytics and model results, inspect WhatsApp integration status, conversations, webhook history and AI audit information. |

See the [admin screens](apps/web/src/features/admin) and [navigation definitions](apps/web/src/components/layout/AppShell.tsx). Some maintenance operations are available directly through the API. A dashboard count is based on the records loaded by that screen. Use the reporting endpoints when a date range or aggregation matters.

## System architecture

The main backend is a **modular monolith**. Fastify builds the domain services in one Node.js process. By default those services call one another directly and share PostgreSQL. The repository also contains independently runnable notification and ML inference applications. Several domains have HTTP client adapters, which are integration boundaries rather than evidence of independently deployed servers.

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

### Technology and source map

| Path                                                                                  | Responsibility and implementation                                                                                                                             |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [apps/web](apps/web)                                                                  | React 18, TypeScript, React Router, Vite, Tailwind CSS, Lucide icons and shared UI components. Context providers manage authentication and cart state.        |
| [apps/api/src/app.ts](apps/api/src/app.ts)                                            | Composition root for Fastify 5. Selects database connections, domain services, remote adapters, workers, routes, authentication and provider implementations. |
| [apps/api/src/http](apps/api/src/http)                                                | Request handling, route parameters, actor resolution, response caching and transport-level validation.                                                        |
| [apps/api/src/modules](apps/api/src/modules)                                          | Business rules, service interfaces, domain-specific repositories, event consumers and HTTP adapters.                                                          |
| [apps/api/src/infra](apps/api/src/infra)                                              | PostgreSQL pool and migrations, Redis, SQL search projections, model storage and AI persistence.                                                              |
| [apps/notifications-service](apps/notifications-service)                              | Separate Fastify application with PostgreSQL storage, event ingestion, delivery attempts, preferences and internal service authentication.                    |
| [ml](ml)                                                                              | Python feature engineering, generated training samples, scikit-learn estimators, training and prediction commands, and shared inference engine.               |
| [apps/ml-service](apps/ml-service)                                                    | FastAPI wrapper around the shared inference engine. Validates requests and resolves artifact paths.                                                           |
| [data.json](data.json)                                                                | Catalog-shaped data file with products and pagination metadata. Starting the application does not import this file.                                           |
| [package.json](package.json) and [.github/workflows/ci.yml](.github/workflows/ci.yml) | npm workspaces, build and validation scripts, and the GitHub Actions workflow definition.                                                                     |

The [API configuration](apps/api/src/config/index.ts) is parsed against a [Zod schema](apps/api/src/config/schema.ts). Some service modes are selected separately. For example, a remote prediction service can score models while training still runs locally. A remote notification service can own delivery while orders remain in the main database.

## Database design

The main application has [28 numbered SQL migrations](apps/api/src/infra/database/migrations). The [migration runner](apps/api/src/infra/database/migrations/runner.ts) compares their numeric prefixes with `schema_migrations`, sorts the pending files and executes each migration in a transaction. The standalone notification service maintains a separate schema and migration runner.

### Core relationships

This diagram shows business relationships. It omits auxiliary tables and some cross-module references that are enforced in service code.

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

### Where the data lives

| Data group             | Representative tables                                                                                                                                                          | Why they are separate                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity               | `users`, `tenants`, `tenant_memberships`, `refresh_tokens`, `user_two_factor_auth`, `security_audit_events`                                                                    | Credentials belong to an identity. Permissions depend on an active membership in a tenant.                                                        |
| Catalog and offers     | `categories`, `products`, `product_skus`, `merchant_profiles`, `merchant_listings`                                                                                             | A SKU is a variant. A listing is one seller's commercial offer for it.                                                                            |
| Availability           | `inventory_items`, `inventory_reservations`, `inventory_movements`                                                                                                             | Separate the current balance, temporary holds and change history.                                                                                 |
| Shopping               | `carts`, `cart_items`, `checkout_sessions`, `checkout_items`, `customer_addresses`, `wishlist_items`                                                                           | A cart changes frequently. A checkout captures the commercial details being validated.                                                            |
| Marketing and feedback | `promotions`, `coupon_redemptions`, `promotional_banners`, `product_reviews`, `product_price_watches`, `back_in_stock_subscriptions`                                           | Campaigns, usage limits, moderation and alerts have distinct lifecycles.                                                                          |
| Orders and money       | `customer_orders`, `seller_orders`, `order_items`, `payment_intents`, `payment_attempts`, `payment_refunds`, `payment_webhook_events`                                          | A single purchase can have multiple sellers, payment attempts and refund records.                                                                 |
| Delivery               | `shipments`, `shipment_items`, `returns`, `return_items`, `carrier_shipment_operations`, `carrier_webhook_events`                                                              | Shipment and return quantities can cover only part of an order.                                                                                   |
| Finance                | `financial_accounts`, `financial_transactions`, `ledger_entries`, `financial_adjustments`, `settlements`, `settlement_items`                                                   | Journal entries explain changes in account balances. A settlement groups eligible entries for a period.                                           |
| Delivery of events     | `outbox_events`, `event_consumer_receipts`, `notifications`, `customer_notification_preferences`                                                                               | Publishing, consuming and notifying a recipient are separately tracked activities.                                                                |
| Read models            | `search_product_projections`, `search_seller_offers`, `search_projection_state`, `analytics_order_facts`, `analytics_daily_metrics`, `derived_recommendations`                 | Search and reporting can be rebuilt from operational data.                                                                                        |
| Prediction and AI      | `ml_models`, `ml_training_jobs`, `ml_predictions`, `ml_retraining_policies`, `ai_conversations`, `ai_messages`, `ai_knowledge_chunks`, `ai_whatsapp_webhooks`, `ai_audit_logs` | Model provenance, predictions, messages and integration audit records are retained separately. Trained estimator files live outside the database. |

## Checkout, payments and fulfillment

### From a cart to a paid order

The [checkout page](apps/web/src/features/checkout/CheckoutPage.tsx) shows success only after a confirmed hold. A stock conflict offers a return to the cart or a retry with the same checkout key. The buyer must receive a matching delivery snapshot before the page submits payment. Indian addresses require a six-digit PIN. Other countries can use different postal formats.

After a decline, the buyer can retry. For an uncertain result, **Check payment status** reads the existing intent. Confirmed success can finalize the order with its checkout-derived key. Recovery references live in the mounted page. If a reload interrupts recovery, reconcile the existing order before starting another purchase. See the [checkout comparison](docs/system-design-jury/usability/BEFORE-AFTER-IMPROVEMENTS.md).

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

1. **Capture the cart.** The [checkout service](apps/api/src/modules/cart-checkout/internal/checkout-service.ts) creates an `OPEN` session with item snapshots and an expiry, 15 minutes by default. Delivery details can be captured from a saved address. The session is separate from the editable cart.
2. **Revalidate.** The server checks ownership, expiry, listing status, price, currency and SKU state. A changed price can reject a stale checkout. The reservation path coordinates concurrent attempts through session states such as `VALIDATING`, `RESERVED` and `READY`.
3. **Apply promotions.** The [pricing module](apps/api/src/modules/promotion-pricing) evaluates automatic offers and supplied coupon codes. Rules include fixed or percentage discounts, order/product/category scope, merchant eligibility, dates, minimum amounts, first-order conditions and usage limits. Redemption is finalized within order creation.
4. **Authorize the purchase.** A [payment intent](apps/api/src/modules/payment/internal/payment-service.ts) belongs to a checkout. Attempts record individual submissions. The UI handles failure, further authentication and success. It includes Razorpay/UPI handling and a cash-on-delivery choice. Actual processing depends on the configured adapter. An internally successful COD flow does not establish that cash has already been collected.
5. **Create the order.** The [order service](apps/api/src/modules/orders/internal/order-service.ts) checks the checkout state, payment success, ownership, checkout reference, amount and currency. It checks for an existing order by checkout or idempotency key, groups lines by merchant and captures catalog snapshots.
6. **Commit and follow up.** The order transaction inserts the buyer and seller records, items, applicable redemption changes and outbox records. Inventory consumption, linking the intent back to the order and clearing the cart follow the transaction. A retry that finds an existing order can retry consumption. Logs and reconciliation matter if follow-up work fails.

### Why two buyers cannot reserve the last unit through the same stock update

The [inventory repository](apps/api/src/modules/inventory/internal/inventory-repository.ts) applies the stock condition inside the PostgreSQL update. The simplified form below illustrates the concurrency boundary.

```sql
UPDATE inventory_items
SET reserved_quantity = reserved_quantity + $1,
    version = version + 1
WHERE id = $2
  AND on_hand_quantity - reserved_quantity - non_sellable_quantity >= $1
RETURNING id, reserved_quantity, version;
```

For 12 on hand, 3 reserved and 2 non-sellable, **7 units are available**. If one request reserves all seven, the next request for one unit cannot satisfy the condition. A zero-row update signals that the hold failed. Expiry and cancellation release holds. Consumption reduces on-hand and reserved quantities. Stock movements preserve the reason for a change.

A reservation protects availability and an idempotency key protects against repeating an operation. Both are needed. Two clicks on **Place order** and two different customers racing for the last item are different failure modes.

### Delivery, returns and finance

- **Shipment.** Sellers create shipments against order items. The [fulfillment service](apps/api/src/modules/fulfillment/internal/fulfillment-service.ts) checks transitions, manages tracking and cancellation, processes carrier callbacks, and evaluates whether the seller's shipments are delivered. Carrier operations and webhook records support duplicate detection.
- **Return.** Eligibility is based on delivered quantity less quantities already requested or returned. The return flow supports review, approval, rejection and cancellation. On completion, the service coordinates refund and inventory restocking. Shipment progress, return status and payment status are separate records.
- **Ledger.** The [settlement service](apps/api/src/modules/settlement-ledger/internal/settlement-service.ts) supports order and refund ingestion, manual adjustments and settlement calculation. A journal requires positive amounts in one currency and equal debit and credit totals. Transaction creation, entries and balance changes are grouped atomically.
- **Settlement.** The order-ingestion method defaults to 10% commission when a rate is omitted. For illustration, ₹1,000 gross at 10% allocates ₹100 commission and ₹900 before refunds or adjustments. A calculated settlement describes an accounting obligation. It does not prove that a bank transfer occurred.

## Search, events and reporting

### Search and read performance

A listing write and a search query have different data needs. [Search projections](apps/api/src/infra/search/sql-search-store.ts) combine product content with seller offers, price ranges and stock information. The SQL store persists generations of the projection. A rebuild prepares a replacement generation and switches the active one. Incremental sync endpoints and the search event consumer maintain individual records.

The current SQL search path loads projection records and calls the shared TypeScript filtering and ranking logic. The [web search client](apps/web/src/features/search/api/search.ts) supports relevance, price and newest ordering, paging, category, brand and seller facets. Loading documents into application memory is an important scaling constraint for large catalogs.

The [browser API client](apps/web/src/api/client.ts) caches selected GETs, shares in-flight work and invalidates related entries after mutations. The [server cache helper](apps/api/src/http/cache-helper.ts) uses route-specific keys, lifetimes and invalidation tags. Redis supports caching and rate limiting. Cache failures have fallback paths. Checkout reads authoritative state again because cached search availability can lag.

### Transactional outbox and background work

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

For order creation, the service writes order and payment events per seller inside the same database transaction as the business rows. A rollback removes both. The relay can publish after commit, so the buyer does not wait for every notification or report update.

Publication and consumption can be repeated. [Consumer receipts](apps/api/src/modules/events) identify work by event and consumer, support retries and quarantine repeatedly failing work. Operators can inspect and replay events or reset receipts through privileged endpoints. **At-least-once delivery** is the useful design model here. A crash between an external side effect and completion recording can still require reconciliation.

| Work started by the API                                              | Normal interval in the application wiring |
| -------------------------------------------------------------------- | ----------------------------------------- |
| Publish pending outbox events                                        | 10 seconds                                |
| Process pending notifications                                        | 30 seconds                                |
| Retry forwarding to the standalone notification service when enabled | 15 seconds                                |
| Expire inventory reservations                                        | 60 seconds                                |
| Check ML retraining policies                                         | 60 seconds                                |
| Sweep price watches                                                  | 60 seconds                                |

These intervals describe how often the application checks for work. Delivery time also depends on the queue and any retries. [Application startup](apps/api/src/app.ts) also wires consumer retries. A non-production API using an external `.render.com` database host skips migrations and scheduled workers to avoid duplicating the deployed instance's work. Normal write requests still affect that shared database.

### Notifications, stock and price alerts

The [notification module](apps/api/src/modules/notifications) records delivery status, attempts and errors. It supports customer channel preferences, retry and dead-letter handling. Resend can deliver email when configured. The default in-memory email, SMS and push providers are useful for tests and do not prove delivery to a recipient.

A [price watch](apps/api/src/modules/price-alerts) compares a previously seen price with the current eligible offer floor. A listing change or periodic sweep can trigger a price-drop message. A [back-in-stock subscription](apps/api/src/modules/customer) instead tracks interest in an unavailable product and responds to inventory events. These features use different triggers and can be managed independently.

### Analytics

The [analytics module](apps/api/src/modules/analytics) maintains facts for orders, payments, fulfillment, settlements, catalog activity and promotions, plus daily metrics. Reports expose sales, merchant and product performance, operations and promotion results. Rebuild operations refresh projections. Merchant reports are scoped to the seller, while platform reports provide cross-merchant oversight.

A dashboard aggregates activity already recorded. A prediction estimates a future quantity or class. A recommendation ranks eligible products. These three outputs have different inputs and evaluation criteria.

## Recommendations

The [recommendation service](apps/api/src/modules/recommendations/internal/recommendation-service.ts) handles personalized, similar, trending and frequently bought together queries. The personalized path uses the authenticated customer and tenant. If history yields no candidates it tries trending products, then a catalog-based fallback. The homepage loads public catalog data for visitors and requests personalized results after authentication.

The default [ranker](apps/api/src/modules/recommendations/internal/recommendation-ranker.ts) uses a deterministic weighted score.

```text
score = candidate base score
      + 10
      + 25 × category match
      + 35 × min(co-purchase count / 10, 1)
      + 20 × min(recent units sold / 50, 1)
      + 10 × customer affinity
```

The constant eligibility contribution applies to candidates reaching the ranker. Category and affinity inputs are normalized scores. The caps prevent very large sales or co-purchase counts from dominating. The ranker rounds scores to four decimal places and breaks ties by product ID. The service decorates results with product and offer information, checks eligibility and includes explanations and fallback metadata.

For example, a base score of 5, category match of 1, four co-purchases, 20 recent sales and affinity of 0.6 give **68**. The model registry described below is a separate path. This ranking calculation does not require a trained model.

## Predictive machine learning

The [Node ML service](apps/api/src/modules/analytics-ml/internal/ml-service.ts) manages training jobs, versions, active models, policies and predictions. Python prepares features, trains estimators, evaluates them and serializes artifacts. The [feature definitions](ml/data/features.py) determine what each prediction actually means.

| Model and entity                 | Main inputs                                                                                   | Target and default estimator                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `DEMAND_FORECASTING` · product   | Lagged sales, 7- and 14-period rolling statistics, price, day of week and weekend flag        | Sum of units over the next prediction horizon. Random forest regression, with Ridge available. |
| `STOCKOUT_RISK` · SKU            | On-hand and reserved units, 7- and 14-day velocity, days of supply, runout rate and lead time | Whether available stock is at or below expected horizon demand. Random forest classification.  |
| `PURCHASE_PROPENSITY` · customer | Recency, 30- and 90-day frequency, lifetime orders, spending and average order value          | A thresholded activity score derived from customer behavior. Random forest classification.     |
| `ANOMALY_DETECTION` · order      | Log order amount, line count, total units, average unit value, hour and night indicator       | A heuristic flag for unusual order size, quantity or timing. Random forest classification.     |

All three classifiers also support logistic regression. The training service defaults to a 7-day horizon except for propensity, which defaults to 14 days. The classification targets are engineered labels. An anomaly flag identifies an order for review. Confirming fraud requires independent evidence.

### Training, evaluation and serving

1. A permitted caller submits `POST /ml/train`. The API returns HTTP 202 with a job reference. A background worker claims pending jobs. The service checks for already active work and has stale-job recovery logic.
2. The service obtains demand, inventory velocity, customer activity or order signals and passes records and configuration to [train.py](ml/train.py) through the [Python runner](apps/api/src/modules/analytics-ml/internal/python-runner.ts).
3. The pipeline records the dataset source, derives feature vectors and targets, and splits data for training, validation and testing. The demand estimator preserves input order. Classifiers use seeded splits with stratification where supported.
4. Regression reports mean absolute error (MAE), root mean squared error (RMSE) and R². Classification reports accuracy, precision, recall, F1 and ROC AUC where applicable. The default acceptance rules are test RMSE at most 100 for demand and test accuracy at least 0.50 for classifiers. These thresholds are configurable. Report measured results from a specific run separately.
5. The Python process writes a Joblib artifact. PostgreSQL stores model metadata, source, metrics, version and artifact path. An approved version replaces the active version for its tenant and type. The service then attempts initial prediction generation. A model can be approved even when that later step fails.
6. Predictions are stored by entity for subsequent reads. Policy evaluation can trigger retraining. The API also exposes manual retraining, job inspection and rollback.

### How to interpret the results

[Bootstrap generation](ml/data/bootstrap.py) runs when the raw input has fewer than **20 demand records** or **10 records for any classifier**. In that case the trainer substitutes generated samples and marks the source `BOOTSTRAP`. Otherwise the source is `REAL`. Feature extraction can still fail if fewer than five usable examples remain.

For a report, record the tenant scope, model version, data source, sample count, horizon, metric split and comparison baseline. A high score on generated data or a rule-derived target measures agreement with that dataset. It cannot establish accuracy on future purchases, real stockouts or verified fraud. The demand feature builder also needs sufficient history per product. A large total catalog alone provides no sales history.

## Assistant and WhatsApp

The [AI orchestrator](apps/api/src/modules/ai/internal/ai-orchestrator.ts) connects conversations, retrieval, tools and audit records. The [tool registry](apps/api/src/modules/ai/internal/tool-registry.ts) defines input schemas, permission requirements and execution handlers. Tools cover product search, categories, offers, inventory, recommendations, demand and stockout signals, orders, payments, shipments, cart changes, checkout and return-policy information. Mutating tools invoke the corresponding commerce services.

The [retrieval service](apps/api/src/modules/ai/internal/rag-service.ts) implements the retrieval step of retrieval-augmented generation (RAG). It versions documents, splits text into overlapping chunks, embeds them and retrieves relevant chunks for a query. The default wiring uses a **mock language model, mock embeddings and an in-memory vector store**. SQL can retain conversations, documents and audits while the in-memory index is lost on restart. This is an implemented retrieval and tool workflow with simulated model providers.

The [WhatsApp adapter](apps/api/src/modules/ai/internal/whatsapp-adapter.ts) handles webhook verification, inbound message processing, duplicate checks, phone linking and verification codes. Linked identities determine the shopper context. The integration has a Meta Cloud API provider and a mock provider. A real messaging demonstration requires Meta credentials, a verified webhook and a reachable service.

## Authentication and isolation

### How a session works

The [API token service](apps/api/src/modules/identity/internal/token-service.ts) and [notification verifier](apps/notifications-service/src/auth/token-verifier.ts) use jsonwebtoken with HS256. Access tokens require the AT type, expiry, user, tenant and role claims. Temporary two-factor challenges cannot serve as access tokens. Legacy signatures are rejected. A valid refresh cookie can restore access. Otherwise sign in again and restart any pending two-factor challenge.

1. The header offers **User** and **Merchant** in a small menu. The two destinations are `/user-sign-in` and `/merchant-sign-in`. Administrators enter through `/admin`. The URL selects a sign-in experience. The server makes the authorization decision.
2. Public registration takes an email, password, tenant name and either `CUSTOMER` or `MERCHANT`. The [identity service](apps/api/src/modules/identity/internal/identity-service.ts) hashes the password with scrypt, creates the tenant and membership and requires email verification before issuing a login session. Verification links last 24 hours. Password reset links last one hour.
3. Login checks the password, verification state and requested role. Accounts with two-factor authentication enabled have an additional challenge. The application supports authenticator setup with a QR code, time-based one-time codes and recovery codes.
4. The [web client](apps/web/src/api/client.ts) keeps the access token in memory and sends it as a bearer token. The [auth routes](apps/api/src/http/identity-routes.ts) set a refresh cookie with `HttpOnly`, `SameSite=Strict`, path `/api/auth` and `Secure` in production. The server stores refresh token hashes and rotates tokens on refresh. Reuse detection can revoke a token family. Logout uses the cookie to revoke the session.
5. When the page reloads, [AuthContext](apps/web/src/features/auth/AuthContext.tsx) attempts session restoration. A guest can receive HTTP 204 from `POST /api/auth/refresh?optional=true`. A protected request that receives a 401 can trigger a shared refresh attempt and a retry.

### Who can access which records?

The API resolves the current user, tenant and active membership, applies role permissions and checks ownership in domain operations. A merchant with permission to adjust inventory still needs to own the relevant offer. A customer order ID alone does not grant access to that order. The [merchant isolation tests](apps/api/test/merchant-flow-isolation.test.ts) and [refresh rotation tests](apps/api/test/token-rotation.test.ts) illustrate these boundaries.

## Run locally

### 1. Install the workspace

Use Node.js 22 and npm 10 or later for a setup close to CI. The root package declares Node.js 20 or later. Install PostgreSQL and its client tools. Python is needed for model training, local prediction and Python tests.

```sh
git clone https://github.com/abhinav-badhe/AI_Driven_Multi_Vendor_Platform.git
cd AI_Driven_Multi_Vendor_Platform
npm ci
createdb -U postgres commerce_local
```

If you already have a checkout, start at `npm ci`. You can also create the empty database in pgAdmin 4. **PostgreSQL holds the data.** Render hosts a PostgreSQL server, and pgAdmin is an optional client for inspecting either that server or your own local server.

### 2. Point the API at a dedicated development database

Generate a signing secret locally.

```sh
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Create a single `.env` at the repository root, beside the root `package.json`. If the file already exists, review its connection settings first. Replace the two uppercase placeholders with the URL-encoded database password and the generated secret.

```dotenv
NODE_ENV=development
HOST=127.0.0.1
PORT=4000
DATABASE_URL=postgresql://postgres:YOUR_URL_ENCODED_PASSWORD@localhost:5432/commerce_local
ACCESS_TOKEN_SECRET=YOUR_GENERATED_SECRET
FRONTEND_URL=http://localhost:3000
PAYMENT_PROVIDER=mock
CARRIER_PROVIDER=mock
WHATSAPP_PROVIDER=mock
```

The [config loader](apps/api/src/config/index.ts) reads the root `.env` in both development and compiled builds, regardless of the working directory. Existing process variables take precedence, including those supplied by Render. A valid `DATABASE_URL` supplies the values for `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USER` and `DATABASE_PASSWORD`. You can supply those five fields separately if you omit the URL.

> **Check the target before starting.** A local process pointed at the same Render database as the deployed API sees and changes the same rows. Skipping migrations and workers does not make that connection read-only. Use a separate database for tests, sample orders, imports and rehearsals. Keep credentials out of source control, screenshots and reports.

### 3. Start the API and storefront

Run these commands from the repository root in separate terminals.

```sh
npm run dev --workspace apps/api
```

```sh
npm run dev --workspace apps/web
```

Open [the local storefront](http://localhost:3000/). The [Vite proxy](apps/web/vite.config.ts) forwards `/api/*` to `http://localhost:4000` and removes the prefix. To change the target, set `VITE_API_URL=http://127.0.0.1:4000` in `apps/web/.env` and restart Vite. This is also useful if localhost resolves to IPv6 while the API listens on IPv4.

| Check                                                           | Expected observation                                                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [API liveness](http://127.0.0.1:4000/live)                      | The Fastify process responds.                                                                                      |
| [API health](http://127.0.0.1:4000/health)                      | Reports application information. The database configuration indicator alone does not establish a successful query. |
| [Categories through Vite](http://localhost:3000/api/categories) | Exercises the proxy and a catalog read. An empty result is possible on first start.                                |
| [Search](http://localhost:3000/api/search?pageSize=12)          | Returns the current search projection, which may initially have no offers.                                         |

### 4. Understand the first run

- **Database** — Normal local startup applies the main SQL migrations. There is no automatic demo catalog or default administrator login. A new database will look different from a populated deployment.
- **Accounts** — Configure email delivery before testing a real verification or password-reset link. The in-memory email implementation does not deliver to an inbox. Public registration cannot create a platform administrator. A trusted operator must provision a verified, active administrator with an active `ADMINISTRATOR` membership in a `PLATFORM` tenant.
- **First purchase** — Register and verify a merchant, submit the merchant profile and have an administrator approve it. Create a category, product and SKU, then publish a merchant listing with a price and stock. Allow search to update or rebuild its projection. Use a verified customer with a delivery address to place an order. Repeat with a second merchant to demonstrate order splitting.
- **Inspect the database** — In pgAdmin, connect to the intended server, select the database and open **Schemas → public → Tables**. These read-only queries identify the connection and check how much catalog and order data exists.

```sql
SELECT current_database(), current_user, inet_server_addr(), inet_server_port();

SELECT
  (SELECT count(*) FROM products) AS products,
  (SELECT count(*) FROM merchant_listings) AS offers,
  (SELECT count(*) FROM customer_orders) AS customer_orders,
  (SELECT count(*) FROM seller_orders) AS seller_orders;
```

## Optional services and integrations

### Python training and inference

From the project root, create a virtual environment with Python 3.12 and activate it in the terminal that starts the API.

```sh
python -m venv .venv
```

Use `.\.venv\Scripts\Activate.ps1` in PowerShell or `source .venv/bin/activate` on macOS and Linux. Then install the pipeline, service and test dependencies.

```sh
python -m pip install -r ml/requirements.txt -r apps/ml-service/requirements.txt pytest httpx
```

The runner invokes `python` by default. Set `PYTHON_PATH` to the environment's interpreter if needed. Training and prediction can both run as subprocesses. To use the HTTP prediction adapter, start a separate process from the repository root.

```sh
python -m uvicorn app.main:app --app-dir apps/ml-service --host 127.0.0.1 --port 8000
```

Set `ML_EXECUTION_MODE=http`, `ML_SERVICE_URL=http://127.0.0.1:8000` and optionally `ML_SERVICE_TIMEOUT_MS=30000` in the API environment. The service provides `GET /health`, `GET /ready` and `POST /v1/predict`. Training still runs on the API side. The inference process needs access to the same trusted artifacts. Check `ML_ARTIFACT_ROOT` when the processes use different working directories. A database backup by itself cannot restore serialized models.

### Standalone notifications

The default path processes notifications within the API. To exercise the separate service, use a dedicated PostgreSQL database.

1. Apply `0001_notifications_service_schema.sql` and then `0002_consumer_receipt_fencing.sql` from the [notification migrations](apps/notifications-service/src/infra/database/migrations). Its [server entry point](apps/notifications-service/src/server.ts) does not run migrations on startup.
2. Set process variables for the service. Use `START_NOTIFICATIONS_SERVICE=true`, `PORT=4005`, its own `DATABASE_URL`, a `JWT_SECRET` matching the API access-token secret and a separate strong `INTERNAL_SERVICE_KEY`. Set email credentials in that process for delivery.
3. Run `npm run dev --workspace apps/notifications-service`. Check `/health` and `/ready` on port 4005.
4. In the main API set `NOTIFICATION_CLIENT_MODE=http`, `NOTIFICATION_SERVICE_URL=http://localhost:4005` and `NOTIFICATION_SERVICE_KEY` matching the internal key. Restart the API. Internal routes support event ingestion, notification requests, transactional email and delivery processing.

### Provider settings

| Capability | Configuration                                             | What to verify                                                                                                                                                                                                        |
| ---------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Redis      | `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_TLS` | The default target is `127.0.0.1:6379`. Check connectivity when testing shared caching and limits.                                                                                                                    |
| Email      | `RESEND_API_KEY`, `EMAIL_FROM`, `FRONTEND_URL`            | Use an authorized sender and point links to the correct web origin.                                                                                                                                                   |
| Payments   | `PAYMENT_PROVIDER=stripe` or `razorpay`                   | Stripe uses `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. Razorpay uses `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`. Check callback routing and signatures in the provider environment. |
| Shipping   | `CARRIER_PROVIDER=shippo`                                 | Set `SHIPPO_API_KEY` and `SHIPPO_WEBHOOK_SECRET` for the carrier adapter.                                                                                                                                             |
| WhatsApp   | `WHATSAPP_PROVIDER=meta`                                  | Configure `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET` and `WHATSAPP_WEBHOOK_VERIFY_TOKEN`. The callback uses `GET` and `POST /ai/whatsapp/webhook`.                                    |
| Web maps   | `VITE_GOOGLE_MAPS_API_KEY`                                | Frontend environment values are visible to browsers. Keep server credentials out of `VITE_*` variables.                                                                                                               |

These settings describe available adapters. They do not establish which providers are active in a particular deployment. The mock modes can exercise the application flow without moving funds, booking a real shipment or sending a WhatsApp message.

## API guide

The main API listens on port 4000 by default. The paths in this table are relative to the Fastify server. Add `/api` when calling through the web origin. Send JSON bodies with `Content-Type: application/json` and use `Authorization: Bearer <access-token>` for protected operations. The browser proxy keeps cookie requests under the correct path.

### Representative endpoints

| Area                     | Reads (`GET`)                                                                                                                                           | Actions (`POST` unless marked)                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity                 | `/auth/me`, `/auth/2fa/status`, `/admin/users`, `/admin/audit-log`                                                                                      | `/auth/register`, `/auth/verify-email`, `/auth/login`, `/auth/2fa/verify-login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` |
| Discovery                | `/products`, `/products/:id/skus`, `/skus/:skuId/listings`, `/categories`, `/banners`, `/search`                                                        | `/search/rebuild`                                                                                                                                                 |
| Merchant and inventory   | `/merchants/me`, `/listings/me`, `/inventory/availability/:listingId`, `/merchant/reviews`                                                              | `/merchants/onboard`, `/merchants/me/submit`, `/merchants/:tenantId/approve`, `/listings`, `/inventory/:id/increase-stock`                                        |
| Shopping                 | `/cart`, `/customer/addresses`, `/customer/wishlist`, `/customer/back-in-stock`, `/price-alerts/mine`                                                   | `/cart/items`, `/checkout/sessions`, `/checkout/sessions/:id/reserve`                                                                                             |
| Payments                 | `/payments/intents/:id`                                                                                                                                 | `/payments/intents`, `/payments/intents/:id/attempts`, `/payments/intents/:id/refund`, `/payments/webhooks/:provider`                                             |
| Orders and logistics     | `/orders`, `/orders/:id`, `/seller/orders`, `/admin/orders`                                                                                             | `/orders`, `/fulfillment/shipments`, `/fulfillment/returns`, `/fulfillment/carrier/callback`                                                                      |
| Finance                  | `/settlement/merchants/:merchantId/summary`, `/settlement/merchants/:merchantId/ledger`                                                                 | `/settlement/ingest/order`, `/settlement/ingest/refund`, `/settlement/settlements/calculate`, `/settlement/settlements/:settlementId/transition`                  |
| Reporting and operations | `/analytics/sales`, `/analytics/merchants`, `/analytics/products`, `/analytics/operations`, `/analytics/promotions`, `/events/outbox`, `/notifications` | `/analytics/rebuild`, `/events/outbox/process`                                                                                                                    |
| Recommendations          | `/recommendations`, `/recommendations/trending`, `/recommendations/similar/:productId`, `/recommendations/frequently-bought-together/:productId`        | `/recommendations/rebuild`                                                                                                                                        |
| ML lifecycle             | `/ml/jobs/:jobId`, `/ml/models`, `/ml/policies/:modelType`                                                                                              | `/ml/train`, `/ml/retrain`, `/ml/models/:modelId/rollback`, `PUT /ml/policies/:modelType`                                                                         |
| Predictions              | `/ml/predictions/demand/:productId`, `/ml/predictions/stockout/:sku`, `/ml/predictions/propensity/:customerId`, `/ml/predictions/anomaly/:orderId`      | Scoring depends on the requested entity, available signals and model state.                                                                                       |
| Assistant                | `/ai/conversations/:id`, `/ai/audit`                                                                                                                    | `/ai/chat`, `/ai/documents`, `/ai/rag/query`                                                                                                                      |

### Try a public read

```sh
curl "http://127.0.0.1:4000/search?pageSize=12"
```

### Trace a checkout in the browser

Open the Network tab while placing a test order with mock payments. Filter by `/api/`. The following request bodies illustrate the identifiers that connect the [checkout](apps/api/src/http/checkout-routes.ts) and [order](apps/api/src/http/order-routes.ts) handlers. Substitute actual IDs from your own test session.

| Step                                               | Request                   | Example JSON                                                                                        |
| -------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------- |
| Select an offer                                    | `POST /cart/items`        | `{"listingId":"<listing-id>","quantity":2}`                                                         |
| Start checkout                                     | `POST /checkout/sessions` | `{"addressId":"<saved-address-id>","idempotencyKey":"checkout-001"}`                                |
| After reservation and a successful payment attempt | `POST /orders`            | `{"checkoutSessionId":"<session-id>","paymentIntentId":"<intent-id>","idempotencyKey":"order-001"}` |

Reuse the same idempotency key when retrying the same operation. Choose a fresh key for a different purchase. The client supplies references. The service verifies eligibility and the amount due before finalizing.

### Trace a training job

A caller with training permission can submit this body to `POST /ml/train`.

```json
{
  "modelType": "DEMAND_FORECASTING",
  "predictionHorizon": "7d"
}
```

HTTP 202 means the job was accepted. Poll `GET /ml/jobs/:jobId`, inspect the resulting version in `GET /ml/models` and check its activation and dataset source before requesting a prediction. See [ML routes](apps/api/src/http/ml-routes.ts) for the remaining parameters.

## Testing and operations

### Reproduce the checks

Run from the repository root with development or test configuration. Activate the Python environment for the last command.

```sh
npm run format:check
npm run lint
npm run typecheck
npm run build
npm test
python -m pytest -q ml/tests apps/ml-service/tests
```

The [CI workflow](.github/workflows/ci.yml) defines npm installation, formatting, linting, type checking, builds and workspace tests for pushes and pull requests targeting `main` and `master`. CI also installs Python 3.12 and ML dependencies for the API tests and runs both Python suites with pytest. The workflow contains no Vercel or Render deployment step.

### Test evidence

The following counts are a local snapshot from the [jury validation](docs/system-design-jury/07-TESTING-RESULTS.md) using Node.js 24.16, npm 11.13 and Python 3.12.10. The four suites passed **1,169 tests** in total.

| Suite                                | Command to run separately                             | Passed |
| ------------------------------------ | ----------------------------------------------------- | -----: |
| Main API                             | `npm run test --workspace apps/api`                   |    964 |
| Storefront and dashboards            | `npm run test --workspace apps/web`                   |    105 |
| Notifications service                | `npm run test --workspace apps/notifications-service` |     68 |
| Python models and prediction service | `python -m pytest -q ml/tests apps/ml-service/tests`  |     32 |

For a report, pair a test with the claim it supports.

| Claim to examine                                                        | Evidence in the repository                                                                                                                                                                                          |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Concurrent stock requests and repeated checkout submissions are handled | [Inventory concurrency](apps/api/test/inventory-concurrency.test.ts), [checkout concurrency](apps/api/test/checkout-concurrency.test.ts) and [checkout validation](apps/api/test/checkout-hardening.test.ts)        |
| Buyer and seller records follow the payment and fulfillment lifecycle   | [Orders and payments](apps/api/test/orders-and-payments.test.ts), [fulfillment and returns](apps/api/test/fulfillment-and-returns.test.ts) and [settlement and ledger](apps/api/test/settlement-and-ledger.test.ts) |
| Consumer failures and duplicate deliveries have explicit handling       | [Consumer reliability](apps/api/test/consumer-reliability.test.ts)                                                                                                                                                  |
| Predictions, retrieval and chat have separate execution paths           | [Predictive ML](apps/api/test/predictive-ml.test.ts), [Python tests](ml/tests), [assistant and retrieval](apps/api/test/ai-and-rag.test.ts) and [WhatsApp commerce](apps/api/test/whatsapp-commerce.test.ts)        |

Many API tests use `pg-mem`, and integration tests can use provider doubles. These results establish behavior under the tested conditions. They do not measure production throughput, PostgreSQL locking under real load, live payment settlement, message delivery or model accuracy on future sales.

### Frontend performance and usability

The [router](apps/web/src/routes/index.tsx) loads merchant, administrator and analytics screens on demand. The entry bundle went from 822.06 to 462.84 kB minified and from 219.99 to 133.05 kB gzip. Deferred chunks download when visited. See the [performance lab](docs/system-design-jury/04-PERFORMANCE-SCALABILITY.md) for measurement limits.

The storefront keeps seller offers visible during session restoration. Buyers can hide and restore suggestions on the current page without erasing shopping history. See the [browser walkthrough](docs/system-design-jury/usability/COGNITIVE-WALKTHROUGH.md) and [accessibility review](docs/system-design-jury/05-SECURITY-ACCESSIBILITY-ETHICS.md) for keyboard, contrast and feedback checks.

## Deployment

The storefront runs on Vercel. Its API rewrite points to Render. The following settings reproduce that topology from this npm workspace. Keep credentials in the host's private environment settings.

### 1. Render PostgreSQL

Use a separate database for each environment. Keep the existing database for an upgrade and back it up before schema changes. Use the internal database URL for a Render API on the same private network. Use the external URL only from authorized external clients. Never expose a database URL through frontend variables.

### 2. Render API web service

Connect the repository and choose the production branch, normally `main`. Keep the working directory at the repository root for the workspace lockfile and SQL migrations.

| Setting               | Value                                                                                         |
| --------------------- | --------------------------------------------------------------------------------------------- |
| Runtime               | Node.js 22, matching CI                                                                       |
| Build                 | `npm ci --include=dev && npm run build --workspace apps/api`                                  |
| Start                 | `npm run start --workspace apps/api`                                                          |
| Health check          | `/live`                                                                                       |
| Network               | Set `HOST=0.0.0.0` and use the host-provided `PORT`                                           |
| Private configuration | `NODE_ENV=production`, `DATABASE_URL` and a strong, stable `ACCESS_TOKEN_SECRET`              |
| Web origin            | Set `FRONTEND_URL` and `CORS_ORIGINS` to the HTTPS storefront origin without a trailing slash |

Production startup applies pending migrations. Keep the source migration directory available alongside the compiled API and check startup logs. Configure email for real signups. Choose payment, carrier and messaging providers explicitly. Use mock providers for isolated demonstrations.

The Node build does not install Python dependencies. Training needs Python, packages from `ml/requirements.txt` and persistent artifact storage. HTTP inference needs access to the same artifacts. If using standalone notifications, coordinate the JWT upgrade and signing secret across both processes. See [optional services](#optional-services-and-integrations).

### 3. Vercel storefront

Import the same repository and branch. Set the project root to `apps/web`, use Vite, build with `npm run build` and serve `dist`. Allow workspace installation to access the root lockfile. Review the API destination for forks and previews. An unchanged preview can send writes to production.

The [Vercel configuration](apps/web/vercel.json) rewrites `/api/:path*` to the Render API before falling back to `index.html` for SPA routes. The hosted web app therefore reaches PostgreSQL through the API. A different hosted API target requires updating that rewrite. The local Vite proxy setting only affects development.

### 4. Release verification

1. Compare commit SHAs in GitHub Actions, Vercel and Render. Automatic releases depend on the Git connection, production branch, deployment rules and account permissions at each host.
2. Check the API's `/live` and `/health` responses. Read `/api/categories` on the web origin to exercise the rewrite and a database query.
3. Reload `/user-sign-in`, `/merchant-sign-in` and `/admin` directly. Verify login and refresh in staging with isolated accounts.
4. If a release fails, inspect build and startup logs. Restore a compatible application revision if necessary. Rolling back application code does not reverse database migrations.

### Troubleshooting

| Symptom                                  | First checks                                                                                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A local change appears online            | Check the actual database host and name in the API process. Two processes can share one Render database.                                                  |
| The storefront is empty                  | Compare product, listing and stock records. Check merchant approval, offer status, search projection and pending events.                                  |
| A user cannot sign in                    | Check the selected portal, verification state, account status and active membership. For refresh failures check the web origin and cookie path.           |
| A job stays pending                      | Inspect worker startup, the database host, queued jobs and consumer receipts. An external Render database in development suppresses scheduled processing. |
| Prediction fails after deployment        | Check Python dependencies, the active version, the artifact path and access to its files. For HTTP scoring also check the inference service's readiness.  |
| An email or carrier update never arrives | Confirm the selected provider, delivery attempts, callback URL and webhook configuration. Correlate API logs with the order or event ID.                  |

The API emits structured logs with request and correlation identifiers, configurable log levels and field redaction. When sharing evidence, remove tokens, credentials, personal addresses and payment data. Use an explicit origin allowlist and review provider credentials, database access and artifact persistence for each deployed environment.
