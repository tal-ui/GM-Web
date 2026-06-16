const { LogLevel } = require('@slack/bolt');
const path = require('node:path');

function requiredEnv(name, env) {
  const value = env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

function parseBoolean(value) {
  return String(value || '').toLowerCase() === 'true';
}

function resolveBoltLogLevel(level) {
  const normalized = String(level || 'info').toLowerCase();
  const levels = {
    debug: LogLevel.DEBUG,
    info: LogLevel.INFO,
    warn: LogLevel.WARN,
    error: LogLevel.ERROR,
  };

  return levels[normalized] || LogLevel.INFO;
}

function loadConfig(env = process.env) {
  const socketMode = parseBoolean(env.SLACK_SOCKET_MODE);
  const appToken = socketMode ? requiredEnv('SLACK_APP_TOKEN', env) : env.SLACK_APP_TOKEN;

  return {
    botToken: requiredEnv('SLACK_BOT_TOKEN', env),
    signingSecret: requiredEnv('SLACK_SIGNING_SECRET', env),
    appToken,
    socketMode,
    port: Number(env.PORT || 3000),
    logLevel: env.LOG_LEVEL || 'info',
    boltLogLevel: resolveBoltLogLevel(env.BOLT_LOG_LEVEL || env.LOG_LEVEL),
    requestChannelId: env.SLACK_REQUEST_CHANNEL_ID || '',
    appBaseUrl: env.APP_BASE_URL || '',
    dataFilePath: env.DATA_FILE_PATH || path.resolve(process.cwd(), 'data', 'requests.json'),
    maxTextLength: Number(env.MAX_TEXT_LENGTH || 3000),
    eventTtlMs: Number(env.EVENT_TTL_MS || 10 * 60 * 1000),
  };
}

module.exports = {
  loadConfig,
  parseBoolean,
  resolveBoltLogLevel,
};
