const pino = require('pino');

function createLogger(level = process.env.LOG_LEVEL || 'info') {
  return pino({
    level,
    base: undefined,
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
      paths: [
        'SLACK_BOT_TOKEN',
        'SLACK_APP_TOKEN',
        'SLACK_SIGNING_SECRET',
        '*.token',
        '*.authorization',
        '*.headers.authorization',
      ],
      censor: '[REDACTED]',
    },
  });
}

module.exports = {
  createLogger,
};
