import { formatMonthLabel } from "@/lib/month-label";
import { getNextCycleMonth, persistSubscriptionAction } from "@/lib/server-data";
import type { SubscriptionAction } from "@/lib/types";

export const runtime = "nodejs";

const validActions = new Set<SubscriptionAction | "resume">(["skip", "pause", "cancel", "resume"]);

function buildMessage(action: SubscriptionAction, effectiveMonth: string | null) {
  if (action === "none") {
    return "Scheduled change cleared. Your plan will renew normally on the next billing date.";
  }

  if (!effectiveMonth) {
    return "Subscription settings updated.";
  }

  const label = action === "skip" ? "Skip" : action === "pause" ? "Pause" : "Cancel";
  return `${label} scheduled for ${formatMonthLabel(effectiveMonth)}. The current cycle remains active until then.`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { action?: SubscriptionAction | "resume" };

    if (!body.action || !validActions.has(body.action)) {
      return Response.json({ error: "Choose a valid subscription action." }, { status: 400 });
    }

    const nextAction = body.action === "resume" ? "none" : body.action;
    const effectiveMonth = nextAction === "none" ? null : getNextCycleMonth();

    persistSubscriptionAction(nextAction);

    return Response.json({
      ok: true,
      scheduledAction: nextAction,
      effectiveMonth,
      message: buildMessage(nextAction, effectiveMonth),
    });
  } catch {
    return Response.json({ error: "Unable to update subscription settings." }, { status: 500 });
  }
}
