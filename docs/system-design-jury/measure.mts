import { buildApp } from '../../apps/api/src/app.js';
import { parseConfig } from '../../apps/api/src/config/index.js';
import { createMigratedTestDatabase } from '../../apps/api/test/helpers/test-db.js';
const db = await createMigratedTestDatabase();
const config = parseConfig({
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://local:unused@127.0.0.1:1/isolated',
  REDIS_PORT: '1',
  LOG_LEVEL: 'fatal',
  ACCESS_TOKEN_SECRET: crypto.randomUUID(),
  PAYMENT_PROVIDER: 'mock',
});
const app = await buildApp({ dbConnection: db, config, skipMigrations: true });
try {
  await app.ready();
  for (const url of ['/categories', '/search?pageSize=12', '/products']) {
    const times: number[] = [];
    let errors = 0;
    for (let i = 0; i < 21; i++) {
      const start = performance.now();
      const response = await app.inject({ method: 'GET', url });
      if (response.statusCode !== 200) errors++;
      times.push(performance.now() - start);
    }
    const cold = times.shift();
    times.sort((a, b) => a - b);
    console.log({ url, errors, cold, median: (times[9] + times[10]) / 2, p95: times[18] });
  }
} finally {
  await app.close();
  await db.close();
}
