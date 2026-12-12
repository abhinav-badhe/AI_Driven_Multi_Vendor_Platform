import { getConfig } from './config/index.js';
import { buildApp } from './app.js';
import { JsonLogger } from './observability/logger.js';

async function start() {
  const config = getConfig();

  const logger = new JsonLogger({
    serviceName: config.observability.serviceName,
    level: config.app.logLevel,
    pretty: config.observability.logPretty,
    redactKeys: config.observability.redactKeys,
  });

  try {
    if (config.postgres.password === 'placeholder_postgres_password') {
      throw new Error('PostgreSQL credentials are required');
    }
    const app = await buildApp({ config });
    await app.listen({ port: config.app.port, host: config.app.host });
    logger.info(`Server listening on http://${config.app.host}:${config.app.port}`, {
      environment: config.app.nodeEnv,
      port: config.app.port,
    });
  } catch (err) {
    logger.fatal('Failed to start HTTP server', {
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    });
    process.exit(1);
  }
}

// Always execute entrypoint
start().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
