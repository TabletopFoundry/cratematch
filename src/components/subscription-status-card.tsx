import { formatMonthLabel } from "@/lib/month-label";

type SubscriptionStatusCardProps = {
  currentPlanName: string;
  billingStatus: "active" | "trial" | "paused";
  currentCycleMonth: string;
  nextCycleMonth: string;
  nextBillingDate: string;
  cutoff: string;
  scheduledAction: "none" | "skip" | "pause" | "cancel";
  scheduledActionMonth: string | null;
};

function formatBillingStatus(status: SubscriptionStatusCardProps["billingStatus"]) {
  switch (status) {
    case "trial":
      return "Trial";
    case "paused":
      return "Paused";
    default:
      return "Active";
  }
}

function buildScheduledChangeCopy(action: SubscriptionStatusCardProps["scheduledAction"], effectiveMonth: string | null) {
  if (action === "none" || !effectiveMonth) {
    return null;
  }

  const monthLabel = formatMonthLabel(effectiveMonth);
  switch (action) {
    case "skip":
      return {
        title: "Skip scheduled",
        body: `${monthLabel} is marked as a skipped crate cycle. Billing resumes normally unless you change it again before the cutoff.`,
      };
    case "pause":
      return {
        title: "Pause scheduled",
        body: `Your subscription is scheduled to pause in ${monthLabel}. The current crate stays active until that handoff month arrives.`,
      };
    case "cancel":
      return {
        title: "Cancellation scheduled",
        body: `Your subscription is scheduled to cancel in ${monthLabel} after the current crate cycle finishes.`,
      };
    default:
      return null;
  }
}

export function SubscriptionStatusCard({
  currentPlanName,
  billingStatus,
  currentCycleMonth,
  nextCycleMonth,
  nextBillingDate,
  cutoff,
  scheduledAction,
  scheduledActionMonth,
}: SubscriptionStatusCardProps) {
  const currentCycleLabel = formatMonthLabel(currentCycleMonth);
  const nextCycleLabel = formatMonthLabel(nextCycleMonth);
  const scheduledChange = buildScheduledChangeCopy(scheduledAction, scheduledActionMonth);

  return (
    <section className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-[0_28px_70px_-44px_rgba(154,52,18,0.4)]">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">Subscription status</p>
      <h2 className="mt-2 text-2xl font-semibold text-stone-950">See what the next cycle will do</h2>
      <p className="mt-3 text-sm leading-7 text-stone-600">
        The current plan, billing state, and cycle timing now live in one place so subscribers can understand what the upcoming crate window means before they make changes.
      </p>

      {scheduledChange && (
        <div className="mt-5 rounded-[1.75rem] border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-stone-700">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{scheduledChange.title}</div>
          <p className="mt-2 leading-7">{scheduledChange.body}</p>
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Current plan</div>
          <div className="mt-2 text-lg font-semibold text-stone-950">{currentPlanName}</div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Billing status</div>
          <div className="mt-2 text-lg font-semibold text-stone-950">{formatBillingStatus(billingStatus)}</div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Next billing date</div>
          <div className="mt-2 text-lg font-semibold text-stone-950">{nextBillingDate}</div>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Next cycle</div>
          <div className="mt-2 text-lg font-semibold text-stone-950">{nextCycleLabel}</div>
        </div>
      </div>

      <div className="mt-5 rounded-[1.75rem] border border-orange-100 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-5 text-sm text-stone-700">
        <div className="font-semibold text-stone-950">Cycle cutoff</div>
        <p className="mt-2 leading-7">
          The current {currentCycleLabel} crate stays in motion. Changes saved before the {cutoff} cutoff shape the following {nextCycleLabel} billing cycle.
        </p>
      </div>
    </section>
  );
}
