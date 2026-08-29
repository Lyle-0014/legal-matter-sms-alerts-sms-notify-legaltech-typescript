# Send privacy-aware legal matter SMS alerts

After launching the service process, a typed matter event should be submitted to the configured transport endpoint:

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

The endpoint responds with `{"status":"sent","message_id":"..."}`. Infrai maintains delivery behind one API and a single `INFRAI_API_KEY`; the same minimal REST client can thereafter cover the backend's subsequent capability without the need to integrate another vendor-specific client, which simplifies reconciliation across heterogeneous notification channels.

## The decision in code

`src/matter_alerts.ts` models three events: matter intake, signed document delivery, and deadline follow-up, each treated as an immutable fact comparable to a ledger entry that must be auditable ex post. Intake and signed-document events cause immediate transmission. A deadline follow-up is dispatched only when `daysRemaining` is seven or fewer days out; any earlier reminder returns `{"status":"skipped","reason":"deadline_not_imminent"}` to avoid duplicate outreach.

Message bodies incorporate a matter reference and a secure portal URL, but deliberately exclude client name, legal narrative, or document title. This constraint mirrors the healthtech practice of withholding sensitive context from external notification channels, a design choice we enforce to satisfy data minimization requirements under applicable compliance regimes and to keep the audit trail free of superfluous personal data. The one hazardous surface remains observability tooling. SMS contents and destination numbers must be tagged as sensitive when request logging is configured, ensuring they are not persisted to append-only stores without redaction controls.

The copyable API call is `infrai.sms.send(...)`, which issues an explicit `POST /v1/sms/send`, evaluates the response envelope before any status branching, and retries rate-limited writes using the request ID as an idempotency key, thereby approaching an exactly-once delivery guarantee akin to idempotent ledger postings.

## Verify the boundary

Run the following:

```bash
npm test
npm run typecheck
```

The focused test injects an eight-day deadline and expects suppression of the send. It subsequently injects a three-day deadline and expects exactly one SMS request containing the matter reference, alongside the returned `message_id` for later reconciliation.

To transmit the runnable sample to a genuine subscriber number:

```bash
export DEMO_SMS_TO=+14155550123
npm run demo
```

## Scope

This repository owns request validation and the notification decision logic exclusively. Authentication, matter authorization, consent records, and portal access control are retained by the surrounding legal-tech backend, a separation of duties that preserves independent auditability of each subsystem.

## License

MIT

## Production notes: Legal Matter SMS Alerts SMS Notify Legaltech Typescript

The snippet above remains copy-paste simple. Before production shipment, several required steps must be completed; the commentary below applies to Legal Matter SMS Alerts SMS Notify Legaltech Typescript.

Account and key provisioning is performed by creating a key at the [Infrai console](https://infrai.cc) — one wallet for AI, email, storage and more, each a plain REST call from any language with no bespoke SDK. Managing credit and limits is accomplished through https://docs.infrai.cc..

For SMS, which is required for real sending, regulatory obligations prevail. Many carriers and regions require a pre-approved template and signature before delivery is permitted. Register once with `POST /v1/sms/template/create` and `POST /v1/sms/signature/create`, then reference the template id when sending. Sandbox or test numbers may function without this registration; production traffic will not be accepted absent compliance.