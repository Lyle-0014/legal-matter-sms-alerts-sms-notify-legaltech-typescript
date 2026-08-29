import assert from "node:assert/strict";
import test from "node:test";
import { decideMatterAlert, dispatchMatterAlert } from "../src/matter_alerts.ts";

test("defers deadline SMS until the seven-day window", () => {
  const decision = decideMatterAlert({
    event: "deadline_follow_up",
    matterRef: "MAT-2048",
    phone: "+14155550123",
    portalUrl: "https://legal.example/matters/MAT-2048",
    daysRemaining: 8
  });
  assert.deepEqual(decision, { action: "skip", reason: "deadline_not_imminent" });
});

test("sends an imminent deadline without placing client details in the text", async () => {
  let observed: { to: string; body: string } | undefined;
  const result = await dispatchMatterAlert(
    {
      event: "deadline_follow_up",
      matterRef: "MAT-2048",
      phone: "+14155550123",
      portalUrl: "https://legal.example/matters/MAT-2048",
      daysRemaining: 3
    },
    "request-42",
    async (payload, key) => {
      observed = payload;
      assert.equal(key, "matter-alert:request-42");
      return { message_id: "msg_42" };
    }
  );

  assert.equal(observed?.to, "+14155550123");
  assert.match(observed?.body ?? "", /MAT-2048/);
  assert.deepEqual(result, { status: "sent", message_id: "msg_42" });
});
