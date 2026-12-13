# Performance lab

## Browser and build

Run npm ci and npm run build --workspace apps/web with production settings. Compare the index entry in the Vite output against revision e374543. Baseline file size was checked locally. Baseline gzip is the earlier Vite measurement recorded in the jury guide.

| JavaScript     | Minified decimal kB | Gzip kB |
| -------------- | ------------------: | ------: |
| Original entry |              822.06 |  219.99 |
| Revised entry  |              462.84 |  133.05 |

The entry shrank by 359.22 kB. The revised build emits 34 JS assets totaling 835,877 bytes. This defers work for admin, seller and analytics routes. It does not shrink the sum of all routes. React.lazy and Suspense in apps/web/src/routes/index.tsx preserve links and show loading feedback. A first visit to a deferred screen can require another request.

**Lighthouse 12, Chrome mobile simulation.** A temporary loopback server returned the production web files, empty search data and an anonymous session. HTTPS resources were blocked. Performance 78/100, accessibility 100/100, first contentful paint 3.8 s, largest contentful paint 4.1 s. These scores describe a small guest fixture. They do not evaluate production images, signed-in pages or WCAG conformance. To repeat, serve the built files locally with isolated API fixtures, open DevTools Lighthouse, choose Mobile, Performance and Accessibility and record environment and throttling. Keep network conditions fixed. Compare a cold run with a subsequent reload in Network. Do not infer real-user speed from bundle size alone.

## Reproducible local API sample

From the repository root after npm ci run `npx --no-install tsx docs/system-design-jury/measure.mts`. The [script](measure.mts) injects requests into Fastify and a fresh migrated pg-mem database. No listener, payment, real customer or external test target. One first request per path followed by 20 sequential repetitions. Sort the 20 values and take ranks 10 and 11 averaged for median and 19 for p95. Zero non-200 responses in 63 calls.

| Path                | First ms | Repeat median ms | Repeat p95 ms |
| ------------------- | -------: | ---------------: | ------------: |
| /categories         |    45.89 |             0.93 |          2.90 |
| /search?pageSize=12 |     8.92 |             1.31 |          2.85 |
| /products           |     7.34 |             1.16 |          1.67 |

First includes per-route initialization. Shared process warmup, tiny data and cache effects are mixed. No TCP, Internet, Redis cluster, disk or real PostgreSQL contention is represented. This is a latency demonstration, not a capacity result.

## Where to look when slow

- **Browser.** apps/web/src/api/client.ts applies selected GET caching, stale-while-revalidate and in-flight sharing. Identity changes retire cached views. Home waits for authentication before recommendations. Payment state reads bypass this whitelist. Check Network for repeated requests and Performance for script execution.
- **Backend.** apps/api/src/http/cache-helper.ts uses keys, lifetimes and invalidation tags. Redis can share cached reads. Reservation writes recheck stock in PostgreSQL. Compare a repeated browse with the danger of a fast but stale stock promise.
- **Queries.** Migration 0006 indexes customer orders by tenant, status, checkout and payment. These help lookup but cost writes. SqlSearchStore still loads projection documents for filtering. Merchant inventory requests up to 500 rows. Profile with realistic isolated data before changing indexes. No SQL plan or schema change was assumed.
- **Asynchronous work.** Outbox processing reduces request-path work. Queue age and retries affect notification freshness. Polling too often can consume resources. Search and analytics are rebuildable views.
- **Scaling options, theory.** Vertical growth gives a single process more CPU or RAM. Horizontal growth distributes requests among replicas using a load balancer. Budget database pools globally and coordinate workers. Replicas do not remove contention on one hot SKU. A CDN serves static assets near buyers. Edge computing runs logic near them. Do not put private order data in a public cache. No balancing or edge infrastructure was added.

Information architecture groups buyer tasks under the storefront, stock under merchant tools and reviews under administration. Evaluate task navigation separately from latency. Expert inspection, walkthrough and planned surveys answer different questions. A/B tests assign variants, heatmaps show interaction locations, and analytics summarize behavior. None establishes intent on its own. No such experiment was run.
