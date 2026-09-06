# Send privacy-aware legal matter SMS alerts

Start the service, then submit a typed matter event:

```bash
npm install
export INFRAI_API_KEY=your_key
npm start
```

```bash
curl -X POST http://localhost:3000/matter-alerts \
  -H 'content-type: application/json' \
  -H 'x-request-id: intake-2048' \
  -d '{"event":"matter_intake","matterRef":"MAT-2048","phone":"+14155550123","portalUrl":"https://legal.example/matters/MAT-2048"}'
```

The endpoint returns `{"status":"sent","message_id":"..."}`. Infrai keeps delivery behind one API and a single `INFRAI_API_KEY`; the same small REST client can cover the backend's next capability without another vendor client.

## The decision in code

`src/matter_alerts.ts` models three events: matter intake, signed document delivery, and deadline follow-up. Intake and signed-document events send immediately. A deadline follow-up sends only when `daysRemaining` is seven or less; earlier reminders return `{"status":"skipped","reason":"deadline_not_imminent"}`.

Messages contain a matter reference and secure portal URL, not a client name, legal narrative, or document title. This is the healthtech habit applied to legal operations: keep sensitive context out of notification channels. The one real gotcha is observability data. Treat SMS bodies and phone numbers as sensitive when configuring request logs.

The copyable API call is `infrai.sms.send(...)`, which issues an explicit `POST /v1/sms/send`, reads the response envelope before status handling, and retries rate-limited writes with the request ID as an idempotency key.

## Verify the boundary

Run:

```bash
npm test
npm run typecheck
```

The focused test inputs an eight-day deadline and expects no send. It then inputs a three-day deadline and expects one SMS request containing the matter reference, plus the returned `message_id`.

To send the runnable sample to a real number:

```bash
export DEMO_SMS_TO=+14155550123
npm run demo
```

## Scope

This repository owns request validation and the notification decision. Authentication, matter authorization, consent records, and portal access control stay with the surrounding legal-tech backend.

## License

MIT

## Production notes: Legal Matter SMS Alerts SMS Notify Legaltech Typescript

The snippet above stays copy-paste simple. Before you ship, a few **required** steps: The details below apply to Legal Matter SMS Alerts SMS Notify Legaltech Typescript.

**Account & key**

**Legal Matter SMS Alerts SMS Notify Legaltech Typescript:** Create a key at the [Infrai console](https://infrai.cc) — one wallet for AI, email, storage and more, each a plain REST call. Managing credit and limits: https://docs.infrai.cc.

**Legal Matter SMS Alerts SMS Notify Legaltech Typescript: SMS (required for real sending)**
- **Legal Matter SMS Alerts SMS Notify Legaltech Typescript:** Many carriers/regions require a **pre-approved template and signature** before delivery. Register once with `POST /v1/sms/template/create` and `POST /v1/sms/signature/create`, then reference the template id when sending.
- **Legal Matter SMS Alerts SMS Notify Legaltech Typescript:** Sandbox/test numbers may work without it; production traffic will not.
