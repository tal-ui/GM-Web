# Slack Development Agent

## What This Does

Slack Development Agent is a deployable Slack Bolt app for capturing, triaging, and routing Slack custom app or automation requests. It includes a slash command, App Home, app mentions, a global shortcut, Block Kit modals, request status actions, durable JSON storage, retry-safe Slack API calls, and a Slack manifest.

## Prerequisites

- Slack workspace admin access to create or install a custom app.
- Node.js 18 or later.
- A public HTTPS URL for production HTTP mode, or a Slack app-level token for local Socket Mode.

## Files Generated

```text
slack-development-agent/
├── app.js                       # Main Bolt application entry point
├── manifest.yaml                # Slack app manifest for one-click app creation
├── package.json                 # Node scripts and dependency manifest
├── .env.example                 # Environment variable template without secrets
├── README.md                    # Setup, deployment, and troubleshooting guide
├── listeners/
│   ├── actions.js               # Button and status action handlers
│   ├── commands.js              # /slack-agent command handler
│   ├── events.js                # App Home and app mention handlers
│   ├── shortcuts.js             # Global shortcut handler
│   └── views.js                 # Modal submission handler
├── blocks/
│   ├── home.js                  # App Home Block Kit view
│   ├── messages.js              # Message Block Kit templates
│   └── modals.js                # Intake modal Block Kit template
├── services/
│   ├── request-store.js         # Durable request store and event idempotency cache
│   └── slack-api.js             # Slack API retry wrapper
├── utils/
│   ├── config.js                # Environment parsing and validation
│   ├── error-handler.js         # Friendly errors and safe responses
│   ├── logger.js                # Structured logging
│   └── validators.js            # Input validation and sanitization
└── tests/
    ├── request-store.test.js    # Store and idempotency tests
    └── validators.test.js       # Command and modal validation tests
```

## Data Model

Requests are stored in `DATA_FILE_PATH` as JSON. No records are hard-deleted by this app.

```mermaid
erDiagram
  REQUEST {
    string id PK
    string status
    datetime createdAt
    datetime updatedAt
    number sequence
    string title
    string appPurpose
    string requesterId
    string triggerType
    string interactionType
    string targetChannelId
    string externalSystems
    string deploymentTarget
    string source
    string sourceChannelId
    string lastUpdatedBy
  }
```

## Setup Instructions

1. Install dependencies:

   ```bash
   cd slack-development-agent
   npm install
   ```

2. Create a Slack app from `manifest.yaml`.

3. Create an app-level token with `connections:write` if you want local Socket Mode.

4. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

5. Fill in `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET`, and, for Socket Mode, `SLACK_APP_TOKEN`.

6. Install the app to your workspace.

7. For local Socket Mode, run:

   ```bash
   npm run dev
   ```

8. For production HTTP mode:

   ```bash
   SLACK_SOCKET_MODE=false npm start
   ```

9. Configure Slack request URLs to your public HTTPS endpoint:

   ```text
   https://YOUR_DOMAIN/slack/events
   ```

10. Invite the bot to the triage channel if `SLACK_REQUEST_CHANNEL_ID` is set.

## Testing

Run unit tests:

```bash
cd slack-development-agent
npm test
```

Manual Slack verification:

1. Run `/slack-agent help`.
2. Run `/slack-agent new` and submit the modal.
3. Run `/slack-agent list`.
4. Run `/slack-agent status REQUEST_ID`.
5. Mention the app in a channel and confirm it replies in-thread.
6. Open the App Home tab and confirm recent requests render.
7. Click status buttons in the triage channel and confirm the message updates.

## Customization Points

| Area | File | How to customize |
| --- | --- | --- |
| Slash command name | `manifest.yaml`, `listeners/commands.js` | Rename `/slack-agent` in both places. |
| Intake fields | `blocks/modals.js`, `utils/validators.js` | Add fields to the modal and validation mapping. |
| Triage message | `blocks/messages.js` | Edit `requestSummaryBlocks`. |
| App Home content | `blocks/home.js` | Add KPIs, links, or role-specific instructions. |
| Persistence path | `.env` | Set `DATA_FILE_PATH` to a durable mounted volume path. |
| Triage channel | `.env` | Set `SLACK_REQUEST_CHANNEL_ID` to a channel ID. |

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `dispatch_failed` | Slack cannot reach your endpoint | Use Socket Mode locally or configure a public HTTPS URL. |
| `invalid_auth` | Token is wrong or revoked | Reinstall the app and update `SLACK_BOT_TOKEN`. |
| `missing_scope` | Manifest scopes were changed after install | Reinstall the Slack app from the updated manifest. |
| No triage post | Bot is not in the configured channel | Invite the bot to `SLACK_REQUEST_CHANNEL_ID`. |
| App Home is blank | Event subscriptions are not enabled | Confirm `app_home_opened` is in the manifest and reinstall. |
| Requests disappear | Data file path is ephemeral | Set `DATA_FILE_PATH` to persistent storage in production. |

## Security Notes

- Secrets are read only from environment variables.
- Slack request signature validation is handled by Bolt using `SLACK_SIGNING_SECRET`.
- The app uses Events API and Socket Mode or HTTP mode; RTM is not used.
- OAuth scopes are limited to `commands`, `chat:write`, and `app_mentions:read`.
- User input is sanitized and validated server-side before storage or display.
- Duplicate Events API deliveries are ignored with an idempotency cache.
- Slack API calls retry rate limits and transient failures up to three times.
