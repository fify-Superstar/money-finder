import { customerFacingExplanation } from "@/lib/results/customerCopy";
import type { MoneyMap, MoneyMapMatch } from "@/lib/results/types";

function FitScore({ score }: { score: number }) {
  return (
    <p className="shrink-0 text-right">
      <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
        Fit score
      </span>
      <span className="mt-1 block text-2xl tabular-nums tracking-tight">
        {score}
        <span className="text-xs text-muted"> /100</span>
      </span>
    </p>
  );
}

function MatchCard({
  match,
  firstName,
}: {
  match: MoneyMapMatch;
  firstName: string;
}) {
  const headingId = `sample-${match.id}`;
  return (
    <article className="premium-panel" aria-labelledby={headingId}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="premium-eyebrow">
            {match.rank === 1 ? "STRONGEST FIT" : "ALSO WORTH A LOOK"} · RANK 0
            {match.rank}
          </p>
          <h3
            id={headingId}
            className="mt-2 text-xl leading-tight tracking-tight break-words"
          >
            {match.name}
          </h3>
          {match.rank === 1 ? (
            <p className="mt-2 text-sm text-muted">
              {firstName}&apos;s example starts here.
            </p>
          ) : null}
        </div>
        <FitScore score={match.score} />
      </div>
      <h4 className="mt-5 text-xs font-medium uppercase tracking-[0.16em] text-muted">
        Why it fits
      </h4>
      <p className="mt-2 text-sm leading-relaxed text-muted break-words">
        {customerFacingExplanation(match.explanation)}
      </p>
      <h4 className="mt-5 text-xs font-medium uppercase tracking-[0.16em] text-mint-glow">
        This week
      </h4>
      <ul className="mt-2 space-y-2">
        {match.actions.map((action) => (
          <li
            key={action.label}
            className="rounded-2xl border border-line bg-paper/80 px-4 py-3 text-sm leading-relaxed break-words"
          >
            {action.label}
          </li>
        ))}
      </ul>
      <h4 className="mt-5 text-xs font-medium uppercase tracking-[0.16em] text-muted">
        Build toward
      </h4>
      <ol className="mt-2 space-y-2">
        {match.milestones.map((step, index) => (
          <li key={step.label} className="flex gap-3 text-sm leading-relaxed">
            <span className="font-display text-copper">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="break-words text-muted">{step.label}</span>
          </li>
        ))}
      </ol>
      {match.avoidNotes.length > 0 ? (
        <div className="mt-5">
          <h4 className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
            Leave this out
          </h4>
          <ul className="mt-2 space-y-2">
            {match.avoidNotes.map((note) => (
              <li
                key={note}
                className="text-sm leading-relaxed text-muted break-words"
              >
                {note}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="mt-5 space-y-3 border-t border-line pt-4 text-sm leading-relaxed text-muted break-words">
        <p>{match.rateNote}</p>
        <p>{match.startupNote}</p>
        <p>{match.platformNote}</p>
      </div>
    </article>
  );
}

export function SampleMoneyMap({ map }: { map: MoneyMap }) {
  if (map.matches.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-muted break-words">
        {map.insight}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {map.matches.map((match) => (
        <MatchCard key={match.id} match={match} firstName={map.firstName} />
      ))}
    </div>
  );
}
