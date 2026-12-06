"use client";

import dynamic from "next/dynamic";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ShareMoneyMapCta } from "@/components/share/ShareMoneyMapCta";
import { ASSESSMENT_RETAKE_HREF } from "@/lib/assessment/persist";
import type { MoneyMap, MoneyMapMatch, MoneyMapStep } from "@/lib/results/types";

const RANK1_ACTIONS_ID = "rank-1-this-week";

const IncomeMilestonesChart = dynamic(
  () =>
    import("@/components/results/IncomeMilestonesChart").then(
      (mod) => mod.IncomeMilestonesChart,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="h-[28rem] rounded-3xl border border-line bg-cream shadow-[0_20px_50px_rgba(23,36,28,0.06)]"
      />
    ),
  },
);

const INCOME_ABOVE_TARGET_EXPLANATION =
  "Eligible match; your income target is above the listed opportunity potential.";
const INCOME_COMPATIBLE_EXPLANATION =
  "Eligible match; the listed income potential is compatible with your target.";

function customerFacingExplanation(explanation: string): string {
  return explanation
    .replaceAll(
      INCOME_ABOVE_TARGET_EXPLANATION,
      "The extra income you wanted is higher than this opportunity's listed range.",
    )
    .replaceAll(
      INCOME_COMPATIBLE_EXPLANATION,
      "This opportunity's listed income range is in line with the extra income you wanted.",
    );
}

function ThisWeekList({
  items,
  headingId,
  sectionId,
}: {
  items: [MoneyMapStep, MoneyMapStep, MoneyMapStep];
  headingId: string;
  sectionId?: string;
}) {
  return (
    <section
      id={sectionId}
      tabIndex={sectionId ? -1 : undefined}
      aria-labelledby={headingId}
      className="space-y-3 scroll-mt-24 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moss"
    >
      <h4
        id={headingId}
        className="text-sm font-medium uppercase tracking-[0.16em] text-muted"
      >
        This week
      </h4>
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={`${headingId}-${item.label}`}
            className="rounded-2xl border border-line bg-paper/80 px-4 py-3 font-medium leading-relaxed"
          >
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

function BuildTowardList({
  items,
  headingId,
}: {
  items: [MoneyMapStep, MoneyMapStep, MoneyMapStep];
  headingId: string;
}) {
  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <h4
        id={headingId}
        className="text-sm font-medium uppercase tracking-[0.16em] text-muted"
      >
        Build toward
      </h4>
      <ol className="space-y-2">
        {items.map((item, index) => (
          <li
            key={`${headingId}-${item.label}`}
            className="flex gap-3 rounded-2xl border border-line bg-paper/80 px-4 py-3"
          >
            <span
              aria-hidden="true"
              className="font-display text-lg text-copper"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="font-medium leading-relaxed">{item.label}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Guidance({ match }: { match: MoneyMapMatch }) {
  return (
    <div className="space-y-4">
      <p className="leading-relaxed text-muted">{match.rateNote}</p>
      <p className="leading-relaxed text-muted">{match.startupNote}</p>
      <p className="leading-relaxed">{match.platformNote}</p>
      {match.avoidNotes.length > 0 ? (
        <div>
          <h3 className="text-sm font-medium uppercase tracking-[0.16em] text-muted">
            Avoid this
          </h3>
          <ul className="mt-2 space-y-2">
            {match.avoidNotes.map((note) => (
              <li key={note} className="leading-relaxed text-muted">
                {note}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function Rank1Hero({
  match,
  firstName,
}: {
  match: MoneyMapMatch;
  firstName: string;
}) {
  const headingId = `money-map-${match.id}`;
  const firstAction = match.actions[0]?.label;

  return (
    <Card
      as="article"
      className="space-y-6 border-moss/35 bg-cream"
      aria-labelledby={headingId}
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-moss">
            Best fit for you
          </p>
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-copper">
            Rank {match.rank}
          </p>
          <h2
            id={headingId}
            className="font-display text-3xl tracking-tight break-words sm:text-4xl"
          >
            {match.name}
          </h2>
          <p className="text-lg leading-relaxed text-muted">
            {firstName}, here is where to start.
          </p>
        </div>
        <p className="shrink-0">
          <span className="block text-sm font-medium uppercase tracking-[0.16em] text-muted">
            Match score
          </span>
          <span className="mt-1 block font-display text-5xl tracking-tight tabular-nums">
            {match.score}
            <span className="text-lg text-muted"> / 100</span>
          </span>
        </p>
      </div>

      {firstAction ? (
        <div className="rounded-2xl border border-moss/25 bg-paper px-4 py-4 sm:px-5">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-moss">
            Start with this
          </p>
          <p className="mt-2 font-display text-2xl tracking-tight break-words">
            {firstAction}
          </p>
        </div>
      ) : null}

      <div>
        <h3 className="text-sm font-medium uppercase tracking-[0.16em] text-muted">
          Why it fits
        </h3>
        <p className="mt-2 leading-relaxed text-muted">
          {customerFacingExplanation(match.explanation)}
        </p>
      </div>

      <Guidance match={match} />

      <div className="grid gap-6 lg:grid-cols-2">
        <ThisWeekList
          headingId={`${match.id}-actions`}
          sectionId={RANK1_ACTIONS_ID}
          items={match.actions}
        />
        <BuildTowardList
          headingId={`${match.id}-milestones`}
          items={match.milestones}
        />
      </div>
    </Card>
  );
}

function SecondaryMatch({ match }: { match: MoneyMapMatch }) {
  const headingId = `money-map-${match.id}`;

  return (
    <Card as="article" className="space-y-5" aria-labelledby={headingId}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-copper">
            Rank {match.rank}
          </p>
          <h3
            id={headingId}
            className="font-display text-2xl tracking-tight break-words"
          >
            {match.name}
          </h3>
        </div>
        <p className="shrink-0 sm:text-right">
          <span className="block text-xs font-medium uppercase tracking-[0.16em] text-muted">
            Match score
          </span>
          <span className="mt-1 block font-display text-3xl tracking-tight tabular-nums">
            {match.score}
            <span className="text-base text-muted"> / 100</span>
          </span>
        </p>
      </div>
      <div>
        <h4 className="text-sm font-medium uppercase tracking-[0.16em] text-muted">
          Why it fits
        </h4>
        <p className="mt-2 leading-relaxed text-muted">
          {customerFacingExplanation(match.explanation)}
        </p>
      </div>
      <Guidance match={match} />
      <div className="grid gap-5 sm:grid-cols-2">
        <ThisWeekList headingId={`${match.id}-actions`} items={match.actions} />
        <BuildTowardList
          headingId={`${match.id}-milestones`}
          items={match.milestones}
        />
      </div>
    </Card>
  );
}

function focusRank1Actions() {
  document.getElementById(RANK1_ACTIONS_ID)?.focus({ preventScroll: true });
}

type MoneyMapViewProps = {
  map: MoneyMap;
};

export function MoneyMapView({ map }: MoneyMapViewProps) {
  const [rank1, ...rest] = map.matches;

  if (!rank1) {
    return null;
  }

  return (
    <div className="print-surface min-w-0 space-y-8">
      <p className="leading-relaxed text-muted">{map.situation}</p>
      <Rank1Hero match={rank1} firstName={map.firstName} />

      <p className="text-sm leading-relaxed text-muted">
        These are ranked fits based on your answers, not a promise of income.
      </p>

      <IncomeMilestonesChart matches={map.matches} />

      {rest.length > 0 ? (
        <div className="space-y-4">
          <h2 className="font-display text-2xl tracking-tight">Also a strong fit</h2>
          {rest.map((match) => (
            <SecondaryMatch key={match.id} match={match} />
          ))}
        </div>
      ) : null}

      <div className="no-print flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a
          href={`#${RANK1_ACTIONS_ID}`}
          className="inline-flex min-h-11 max-w-full items-center justify-center whitespace-normal rounded-full border-2 border-mint bg-moss px-6 py-3 text-center text-base font-medium text-cream shadow-[0_0_18px_rgba(61,255,166,0.28)] transition hover:border-mint-glow hover:bg-moss-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          onClick={focusRank1Actions}
        >
          Start with {rank1.name}
        </a>
        <Button type="button" variant="secondary" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
        <Button href={ASSESSMENT_RETAKE_HREF} variant="secondary">
          Retake assessment
        </Button>
      </div>

      <ShareMoneyMapCta />
    </div>
  );
}
