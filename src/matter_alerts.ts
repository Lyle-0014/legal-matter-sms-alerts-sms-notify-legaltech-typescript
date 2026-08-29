import { z } from "zod";
import { infrai, type SmsSendResult } from "./infrai.ts";

const phone = z.string().regex(/^\+[1-9]\d{7,14}$/);

export const matterAlertSchema = z.discriminatedUnion("event", [
  z.object({
    event: z.literal("matter_intake"),
    matterRef: z.string().min(1).max(32),
    phone,
    portalUrl: z.string().url()
  }).strict(),
  z.object({
    event: z.literal("signed_document"),
    matterRef: z.string().min(1).max(32),
    phone,
    portalUrl: z.string().url()
  }).strict(),
  z.object({
    event: z.literal("deadline_follow_up"),
    matterRef: z.string().min(1).max(32),
    phone,
    portalUrl: z.string().url(),
    daysRemaining: z.number().int().min(0).max(365)
  }).strict()
]);

export type MatterAlert = z.infer<typeof matterAlertSchema>;

export type AlertDecision =
  | { action: "send"; message: string }
  | { action: "skip"; reason: "deadline_not_imminent" };

export function decideMatterAlert(input: MatterAlert): AlertDecision {
  if (input.event === "matter_intake") {
    return {
      action: "send",
      message: `Matter ${input.matterRef} is open. Review intake securely: ${input.portalUrl}`
    };
  }
  if (input.event === "signed_document") {
    return {
      action: "send",
      message: `A signed document is ready for matter ${input.matterRef}. Open the secure portal: ${input.portalUrl}`
    };
  }
  if (input.daysRemaining > 7) {
    return { action: "skip", reason: "deadline_not_imminent" };
  }
  return {
    action: "send",
    message: `Matter ${input.matterRef} has a deadline in ${input.daysRemaining} day(s). Review next steps: ${input.portalUrl}`
  };
}

export type DispatchResult =
  | { status: "sent"; message_id: string }
  | { status: "skipped"; reason: "deadline_not_imminent" };

type SendSms = (payload: { to: string; body: string }, idempotencyKey: string) => Promise<SmsSendResult>;

export async function dispatchMatterAlert(
  input: MatterAlert,
  requestId: string,
  sendSms: SendSms = infrai.sms.send
): Promise<DispatchResult> {
  const decision = decideMatterAlert(input);
  if (decision.action === "skip") return { status: "skipped", reason: decision.reason };

  const sent = await sendSms(
    { to: input.phone, body: decision.message },
    `matter-alert:${requestId}`
  );
  return { status: "sent", message_id: sent.message_id };
}
