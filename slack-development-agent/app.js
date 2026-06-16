require('dotenv').config({ quiet: true });

const { App } = require('@slack/bolt');
const registerActions = require('./listeners/actions');
const registerCommands = require('./listeners/commands');
const registerEvents = require('./listeners/events');
const registerShortcuts = require('./listeners/shortcuts');
const registerViews = require('./listeners/views');
const { RequestStore } = require('./services/request-store');
const { loadConfig } = require('./utils/config');
const { toLogContext } = require('./utils/error-handler');
const { createLogger } = require('./utils/logger');

function createApplication(runtimeConfig = loadConfig()) {
  const logger = createLogger(runtimeConfig.logLevel);
  const store = new RequestStore({
    eventTtlMs: runtimeConfig.eventTtlMs,
    filePath: runtimeConfig.dataFilePath,
  });

  const app = new App({
    token: runtimeConfig.botToken,
    signingSecret: runtimeConfig.signingSecret,
    socketMode: runtimeConfig.socketMode,
    appToken: runtimeConfig.socketMode ? runtimeConfig.appToken : undefined,
    logLevel: runtimeConfig.boltLogLevel,
    customRoutes: [
      {
        path: '/health',
        method: ['GET'],
        handler: (_req, res) => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, app: 'slack-development-agent' }));
        },
      },
    ],
  });

  const dependencies = { config: runtimeConfig, logger, store };
  registerCommands(app, dependencies);
  registerActions(app, dependencies);
  registerEvents(app, dependencies);
  registerShortcuts(app, dependencies);
  registerViews(app, dependencies);

  app.error(async (error) => {
    logger.error({ error: toLogContext(error) }, 'Unhandled Slack Bolt error');
  });

  return { app, config: runtimeConfig, logger, store };
}

async function start() {
  const runtime = createApplication();
  await runtime.app.start(runtime.config.port);
  runtime.logger.info(
    { port: runtime.config.port, socketMode: runtime.config.socketMode },
    'Slack Development Agent is running',
  );
}

if (require.main === module) {
  const fallbackLogger = createLogger();
  start().catch((error) => {
    fallbackLogger.fatal({ error: toLogContext(error) }, 'Failed to start Slack Development Agent');
    process.exit(1);
  });
}

module.exports = {
  createApplication,
  start,
};
