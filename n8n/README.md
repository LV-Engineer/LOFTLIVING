# n8n

`workflows/` holds a snapshot of all 12 workflows. Import them in n8n (Workflows > Import from file), then create the credentials below, open each workflow, assign the credentials to its nodes and publish it.

Credentials are not stored in this repository. Create them by hand:

- Telegram account (telegramApi)
- Postgres account (postgres)
- Google Sheets account (googleSheetsOAuth2Api)
- Google Sheets Trigger account (googleSheetsTriggerOAuth2Api)
- Admin API Secret (httpHeaderAuth)
- Google Drive account (googleDriveOAuth2Api)
- Ollama account (ollamaApi)
- Qdrant account (qdrantApi)
- Google Gemini(PaLM) Api account (googlePalmApi)
- Monobank token (httpHeaderAuth)
- Nova Poshta (httpCustomAuth)
- Gmail account (gmailOAuth2)
- Feedback Stats Auth (httpHeaderAuth)

Webhook credentials (Header Auth): `X-Admin-Secret` for Order Status and Nova Poshta TTN (value from `N8N_NOTIFY_SECRET` in `env/admin.env`), a separate key for Feedback Stats.
