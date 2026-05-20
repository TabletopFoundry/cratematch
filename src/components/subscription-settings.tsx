"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { formatMonthLabel } from "@/lib/month-label";
import type { SubscriptionAction, UserProfile } from "@/lib/types";

type ManageAction = Exclude<SubscriptionAction, "none"> | "resume";

type SubscriptionSettingsProps = {
  currentPlanName: string;
  billingStatus: UserProfile["billingStatus"];
  nextBillingDate: string;
  currentCycleMonth: string;
  nextCycleMonth: string;
  cutoff: string;
  initialScheduledAction: SubscriptionAction;
  initialScheduledActionMonth: string | null;
};

const ACTION_COPY: Record<Exclude<SubscriptionAction, "none">, { label: string; description: string }> = {
  skip: {
    label: "Skip next box",
    description: "Advance one cycle without generating the next crate.",
  },
  pause: {
    label: "Pause after current cycle",
    description: "Keep the current preview, then hold billing and curation next cycle.",
  },
  cancel: {
    label: "Cancel after current cycle",
    description: "Finish the current cycle and stop the demo subscription after that.",
  },
};

function formatBillingStatus(status: UserProfile["billingStatus"]) {
  switch (status) {
    case "trial":
      return "Trial";
    case "paused":
      return "Paused";
    default:
      return "Active";
  }
}

function buildScheduledMessage(action: SubscriptionAction, effectiveMonth: string | null, currentPlanName: string) {
  if (action === "none" || !effectiveMonth) {
    return `${currentPlanName} renews on ${effectiveMonth ?? "the next billing date"}. No cycle changes are scheduled right now.`;
  }

  const actionLabel = ACTION_COPY[action].label;
  return `${actionLabel} is scheduled for ${formatMonthLabel(effectiveMonth)}. The current cycle stays visible until that change takes effect.`;
}

export function SubscriptionSettings({
  currentPlanName,
  billingStatus,
  nextBillingDate,
  currentCycleMonth,
  nextCycleMonth,
  cutoff,
  initialScheduledAction,
  initialScheduledActionMonth,
}: SubscriptionSettingsProps) {
  const router = useRouter();
  const [scheduledAction, setScheduledAction] = useState<SubscriptionAction>(initialScheduledAction);
  const [scheduledActionMonth, setScheduledActionMonth] = useState<string | null>(initialScheduledActionMonth);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<ManageAction | null>(null);
  const [pending, startTransition] = useTransition();

  function submitAction(action: ManageAction) {
    setStatus(null);
    setError(null);
    setPendingAction(action);

    startTransition(async () => {
      try {
        const response = await fetch("/api/subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });

        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? "Unable to update subscription settings.");
        }

        const body = (await response.json()) as {
          scheduledAction: SubscriptionAction;
          effectiveMonth: string | null;
          message: string;
        };

        setScheduledAction(body.scheduledAction);
        setScheduledActionMonth(body.effectiveMonth);
        setStatus(body.message);
        router.refresh();
      } catch (subscriptionError) {
        setError(subscriptionError instanceof Error ? subscriptionError.message : "Unable to update subscription settings.");
      } finally {
        setPendingAction(null);
      }
    });
  }

  const currentCycleLabel = formatMonthLabel(currentCycleMonth);
  const nextCycleLabel = formatMonthLabel(nextCycleMonth);
  const scheduleSummary =
    scheduledAction === "none"
      ? `${currentPlanName} is ${formatBillingStatus(billingStatus).toLowerCase()} and renews on ${nextBillingDate}.`
      : buildScheduledMessage(scheduledAction, scheduledActionMonth, currentPlanName);

  return (
    <section className="grid gap-6 rounded-[2rem] border border-orange-100 bg-white p-6 shadow-[0_28px_70px_-44px_rgba(154,52,18,0.4)] lg:grid-cols-[1fr_1.05fr]">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">Self-serve controls</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-950">Adjust the next cycle without contacting support</h2>
        <p className="mt-3 text-sm leading-7 text-stone-600">
          These mock account controls apply to the next ungenerated cycle. The current {currentCycleLabel} preview stays visible, and anything you schedule now targets {nextCycleLabel} before the {cutoff} cutoff.
        </p>
        <div className="mt-5 rounded-[1.75rem] border border-orange-100 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-5 text-sm text-stone-700">
          <div className="font-semibold text-stone-950">Scheduled state</div>
          <p className="mt-2 leading-7">{scheduleSummary}</p>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Current plan</div>
            <div className="mt-2 text-lg font-semibold text-stone-950">{currentPlanName}</div>
          </div>
          <div className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-stone-500">Next billing date</div>
            <div className="mt-2 text-lg font-semibold text-stone-950">{nextBillingDate}</div>
          </div>
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-orange-100 bg-stone-50 p-5">
        <div className="space-y-3 text-sm text-stone-600">
          <p>Choose the next-cycle action that matches how you want the demo subscription to behave.</p>
          <p>You can replace a scheduled action at any time before the cutoff, or clear it and resume normal billing.</p>
        </div>

        <div role="status" aria-live="polite" className="mt-4">
          {(status || error) && (
            <div className={`rounded-2xl px-4 py-3 text-sm ${status ? "border border-emerald-200 bg-emerald-50 text-emerald-900" : "border border-rose-200 bg-rose-50 text-rose-900"}`}>
              {status ?? error}
            </div>
          )}
        </div>

        <div className="mt-5 grid gap-3">
          {(Object.entries(ACTION_COPY) as Array<[Exclude<SubscriptionAction, "none">, (typeof ACTION_COPY)[Exclude<SubscriptionAction, "none">]]>).map(([action, copy]) => {
            const active = scheduledAction === action;
            return (
              <button
                key={action}
                type="button"
                onClick={() => submitAction(action)}
                disabled={pending}
                className={`rounded-[1.5rem] border px-4 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${active ? "border-orange-500 bg-orange-500 text-white shadow-lg shadow-orange-200" : "border-orange-200 bg-white text-stone-700 hover:border-orange-400"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{copy.label}</span>
                  {active && <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]">Scheduled</span>}
                </div>
                <div className={`mt-2 text-sm ${active ? "text-white/90" : "text-stone-600"}`}>{copy.description}</div>
                {pendingAction === action && <div className="mt-3 text-xs font-semibold uppercase tracking-[0.18em]">Saving…</div>}
              </button>
            );
          })}
        </div>

        {scheduledAction !== "none" && (
          <button
            type="button"
            onClick={() => submitAction("resume")}
            disabled={pending}
            className="mt-4 w-full rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-medium text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          >
            {pendingAction === "resume" ? "Clearing…" : "Resume normal billing"}
          </button>
        )}
      </div>
    </section>
  );
}
