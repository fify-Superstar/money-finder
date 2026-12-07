"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PREMIUM_OFFICIAL_LINKS } from "@/lib/results/premium/build";
import type {
  PremiumListing,
  PremiumPack,
  PremiumScript,
} from "@/lib/results/premium/types";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="no-print mt-3"
      onClick={() => {
        void navigator.clipboard
          ?.writeText(text)
          .then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          })
          .catch(() => setCopied(false));
      }}
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </Button>
  );
}

function ScriptBlock({ script }: { script: PremiumScript }) {
  return (
    <div className="premium-print-block min-w-0 rounded-2xl border border-line bg-paper/80 px-4 py-4">
      <h5 className="text-sm font-medium text-ink">{script.label}</h5>
      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
        {script.body}
      </p>
      <CopyButton text={script.body} />
    </div>
  );
}

function ListingBlock({ listing }: { listing: PremiumListing }) {
  return (
    <div className="premium-print-block min-w-0 rounded-2xl border border-line bg-paper/80 px-4 py-4">
      <h5 className="text-sm font-medium uppercase tracking-[0.14em] text-copper">
        {listing.platform}
      </h5>
      <p className="mt-2 break-words text-sm leading-relaxed text-ink">
        {listing.lead}
      </p>
      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
        {listing.copy}
      </p>
      <CopyButton text={`${listing.platform}\n\n${listing.copy}`} />
    </div>
  );
}

export function PremiumDelivery({ pack }: { pack: PremiumPack }) {
  return (
    <section aria-labelledby="premium-delivery" className="min-w-0 space-y-6">
      <div className="min-w-0 space-y-3">
        <h2
          id="premium-delivery"
          className="font-display text-2xl tracking-tight break-words"
        >
          Premium plan
        </h2>
        <p className="break-words leading-relaxed text-muted">
          A 30-day plan and starter kit for each of your Top 3, an Australian
          setup checklist, and four weekly check-in prompts. The prompts are
          in this Money Map and the PDF. They are not emailed. Generated from
          your answers. These are ranked fits, not a promise of income.
        </p>
      </div>

      {pack.ideas.map((idea) => (
        <Card
          key={idea.ideaId}
          as="article"
          className="min-w-0 space-y-6"
          aria-labelledby={`premium-${idea.ideaId}`}
        >
          <div className="min-w-0 space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-moss">
              30-day plan
            </p>
            <h3
              id={`premium-${idea.ideaId}`}
              className="font-display text-2xl tracking-tight break-words"
            >
              {idea.ideaName}
            </h3>
            <p className="break-words leading-relaxed text-muted">{idea.fitNote}</p>
          </div>

          {idea.notes.length > 0 ? (
            <ul className="space-y-2">
              {idea.notes.map((note) => (
                <li
                  key={note}
                  className="break-words rounded-2xl border border-line bg-paper/80 px-4 py-3 text-sm leading-relaxed text-muted"
                >
                  {note}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="space-y-4">
            {idea.weeks.map((week) => (
              <div
                key={week.week}
                className="premium-print-block min-w-0 rounded-2xl border border-line px-4 py-4"
              >
                <h4 className="break-words font-display text-xl tracking-tight">
                  Week {week.week}
                  <span className="text-muted"> · {week.title}</span>
                </h4>
                <p className="mt-2 break-words text-sm leading-relaxed text-muted">
                  {week.timeNote}
                </p>
                <ol className="mt-3 space-y-2">
                  {week.steps.map((step) => (
                    <li
                      key={step}
                      className="break-words rounded-2xl bg-paper/80 px-4 py-3 text-sm font-medium leading-relaxed"
                    >
                      {step}
                    </li>
                  ))}
                </ol>
                {week.deferred.length > 0 ? (
                  <p className="mt-3 break-words text-sm leading-relaxed text-muted">
                    Not this week, because the hours you named are already
                    used: {week.deferred.join("; ")}.
                  </p>
                ) : null}
                <p className="mt-3 break-words text-sm leading-relaxed text-muted">
                  {week.leftoverNote}
                </p>
              </div>
            ))}
          </div>

          <div className="min-w-0 space-y-3">
            <h4 className="font-display text-xl tracking-tight">Pricing guide</h4>
            <p className="break-words leading-relaxed text-muted">
              {idea.pricing.intro}
            </p>
            <ul className="space-y-2">
              {idea.pricing.factors.map((factor) => (
                <li
                  key={factor}
                  className="break-words rounded-2xl border border-line bg-paper/80 px-4 py-3 text-sm leading-relaxed"
                >
                  {factor}
                </li>
              ))}
            </ul>
            <p className="break-words text-sm leading-relaxed text-muted">
              {idea.pricing.closing}
            </p>
          </div>

          <div className="min-w-0 space-y-3">
            <h4 className="font-display text-xl tracking-tight">
              {idea.messagesTitle}
            </h4>
            <div className="space-y-3">
              {idea.scripts.map((script) => (
                <ScriptBlock key={script.label} script={script} />
              ))}
            </div>
          </div>

          <div className="min-w-0 space-y-3">
            <h4 className="font-display text-xl tracking-tight">Listing copy</h4>
            {idea.listingNote ? (
              <p className="break-words leading-relaxed text-muted">
                {idea.listingNote}
              </p>
            ) : (
              <div className="space-y-3">
                {idea.listings.map((listing) => (
                  <ListingBlock key={listing.platform} listing={listing} />
                ))}
              </div>
            )}
          </div>
        </Card>
      ))}

      <Card
        as="section"
        className="min-w-0 space-y-5"
        aria-labelledby="premium-setup"
      >
        <div className="min-w-0 space-y-2">
          <h2
            id="premium-setup"
            className="font-display text-2xl tracking-tight break-words"
          >
            Australian setup checklist
          </h2>
          <p className="break-words text-sm leading-relaxed text-muted">
            {pack.setupDisclaimer}
          </p>
        </div>
        <ol className="space-y-4">
          {pack.setupItems.map((item, index) => (
            <li key={item.title} className="premium-print-block min-w-0">
              <h3 className="break-words text-lg font-medium">
                {index + 1}. {item.title}
              </h3>
              <p className="mt-2 break-words text-sm leading-relaxed text-muted">
                {item.body}
              </p>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 items-center break-words font-medium text-moss underline underline-offset-2"
              >
                {item.linkLabel}
              </a>
              <p className="break-all text-xs leading-relaxed text-muted">
                {item.href}
              </p>
            </li>
          ))}
        </ol>
        {pack.ideaLicences.length > 0 ? (
          <div className="space-y-3">
            <h3 className="text-lg font-medium">Licences for your Top 3</h3>
            <ul className="space-y-3">
              {pack.ideaLicences.map((item) => (
                <li
                  key={item.ideaName}
                  className="premium-print-block min-w-0 rounded-2xl border border-line bg-paper/80 px-4 py-3"
                >
                  <p className="font-medium break-words">{item.ideaName}</p>
                  <p className="mt-1 break-words text-sm leading-relaxed text-muted">
                    {item.note}
                  </p>
                </li>
              ))}
            </ul>
            <a
              href={PREMIUM_OFFICIAL_LINKS.licencesGuide}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center break-words text-sm font-medium text-moss underline underline-offset-2"
            >
              Licences and permits (business.gov.au)
            </a>
          </div>
        ) : null}
      </Card>

      <Card
        as="section"
        className="min-w-0 space-y-4"
        aria-labelledby="premium-check-ins"
      >
        <h2
          id="premium-check-ins"
          className="font-display text-2xl tracking-tight break-words"
        >
          Week 1–4 check-in prompts
        </h2>
        <p className="break-words text-sm leading-relaxed text-muted">
          {pack.checkInNote}
        </p>
        <ol className="space-y-3">
          {pack.checkIns.map((checkIn) => (
            <li
              key={checkIn.week}
              className="premium-print-block min-w-0 rounded-2xl border border-line bg-paper/80 px-4 py-3"
            >
              <h3 className="text-sm font-medium uppercase tracking-[0.16em] text-moss">
                Week {checkIn.week}
              </h3>
              <p className="mt-2 break-words leading-relaxed">{checkIn.prompt}</p>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
}
