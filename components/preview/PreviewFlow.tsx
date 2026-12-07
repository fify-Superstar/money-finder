"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isValidEmail } from "@/lib/assessment/engine";
import { PREVIEW_QUESTIONS, type PreviewAnswers } from "@/lib/preview/questions";
import { PaymentClickTracker } from "@/components/marketing/PaymentClickTracker";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { OptionSelector } from "@/components/ui/OptionSelector";
import { ProgressIndicator } from "@/components/ui/ProgressIndicator";
import { QuestionContainer } from "@/components/ui/QuestionContainer";
import { TextField } from "@/components/ui/TextField";

type PublicIdea = {
  rank: number;
  name: string;
  why: string;
};

type LoggedState = "saved" | "skipped" | "failed";

type UnlockState = {
  logged: LoggedState;
  matches: PublicIdea[];
};

const ASSUMPTION =
  "This uses the same matching engine as the Money Map, with the goal, time, skill and budget you just chose. It keeps only ideas that fit a cautious risk setting (1 on the 1–5 scale in the full assessment). Working style, technology comfort and an income target are not asked here, so the 12-question Money Map can rank different ideas. Ranked fits, not a promise of income.";

function unlockMessage(
  teaser: PublicIdea | null,
  logged: LoggedState,
  savedCopy: string,
): string {
  if (teaser) {
    return savedCopy;
  }
  if (logged === "saved") {
    return "Saved. Your email and these answers are on our list. There isn't a preview match to show from these answers. We don't send a results email.";
  }
  return "There isn't a preview match to show from these answers. We couldn't save your email just now. We don't send a results email.";
}

function readIdea(value: unknown): PublicIdea | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  const idea = value as Record<string, unknown>;
  if (typeof idea.name !== "string" || typeof idea.why !== "string") {
    return null;
  }
  return {
    rank: typeof idea.rank === "number" ? idea.rank : 1,
    name: idea.name,
    why: idea.why,
  };
}

async function postJson(path: string, payload: unknown): Promise<Response> {
  return fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function PreviewFlow({ standardHref }: { standardHref: string }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<PreviewAnswers>>({});
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"questions" | "loading" | "result">("questions");
  const [teaser, setTeaser] = useState<PublicIdea | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [unlock, setUnlock] = useState<UnlockState | null>(null);

  useEffect(() => {
    if (!unlock) {
      return;
    }
    document.getElementById("preview-unlocked")?.scrollIntoView({ block: "start" });
  }, [unlock]);

  const question = PREVIEW_QUESTIONS[index] ?? PREVIEW_QUESTIONS[0];
  const selected = answers[question.field] ?? "";

  function selectAnswer(value: string) {
    setAnswers((current) => ({ ...current, [question.field]: value }));
    setQuestionError(null);
  }

  async function showTeaser(nextAnswers: PreviewAnswers) {
    setPhase("loading");
    setLoadError(null);
    setUnlock(null);
    try {
      const response = await postJson("/api/preview/teaser", { answers: nextAnswers });
      const body: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof body === "object" &&
          body !== null &&
          typeof (body as { error?: unknown }).error === "string"
            ? (body as { error: string }).error
            : "We couldn't match those answers. Please try again.";
        setLoadError(message);
        setPhase("questions");
        return;
      }
      const record = body as { teaser?: unknown };
      setTeaser(readIdea(record.teaser));
      setPhase("result");
    } catch {
      setLoadError("We couldn't match those answers. Please try again.");
      setPhase("questions");
    }
  }

  function continueQuestions() {
    if (!selected) {
      setQuestionError("Choose an answer to continue.");
      return;
    }
    const nextAnswers = { ...answers, [question.field]: selected };
    if (index < PREVIEW_QUESTIONS.length - 1) {
      setAnswers(nextAnswers);
      setIndex((current) => current + 1);
      setQuestionError(null);
      return;
    }
    const complete = nextAnswers as PreviewAnswers;
    setAnswers(complete);
    void showTeaser(complete);
  }

  async function submitEmail() {
    if (submitting) {
      return;
    }
    const trimmed = email.trim();
    if (!isValidEmail(trimmed)) {
      setEmailError("Enter a valid email address.");
      return;
    }
    if (
      !answers.goal ||
      !answers.time ||
      !answers.skill ||
      !answers.budget
    ) {
      setEmailError("Answer the four questions first.");
      return;
    }

    setSubmitting(true);
    setEmailError(null);
    try {
      const response = await postJson("/api/preview/unlock", {
        email: trimmed,
        marketingConsent,
        company_website: honeypot,
        answers: {
          goal: answers.goal,
          time: answers.time,
          skill: answers.skill,
          budget: answers.budget,
        },
      });
      const body: unknown = await response.json();
      const record =
        typeof body === "object" && body !== null
          ? (body as {
              ok?: unknown;
              ignored?: unknown;
              error?: unknown;
              logged?: unknown;
              matches?: unknown;
            })
          : null;

      if (!response.ok) {
        setEmailError(
          typeof record?.error === "string"
            ? record.error
            : "We couldn't save that just now. Please try again.",
        );
        return;
      }

      if (record?.ignored === true || record?.ok !== true) {
        setEmailError("We couldn't continue that submission. Please try again.");
        return;
      }

      const logged = record.logged;
      const matches = Array.isArray(record.matches)
        ? record.matches
            .map(readIdea)
            .filter((idea): idea is PublicIdea => idea !== null)
        : [];
      setUnlock({
        logged:
          logged === "saved" || logged === "skipped" || logged === "failed"
            ? logged
            : "failed",
        matches,
      });
    } catch {
      setEmailError("We couldn't save that just now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const savedCopy =
    unlock?.logged === "saved"
      ? "Saved. Your email and these answers are on our list. Your preview matches are below. We don't send a results email."
      : "Your preview matches are below. We couldn't save your email just now, so it may not be on our list. We don't send a results email.";

  return (
    <Container className="py-8 pb-24 sm:py-12">
      <header className="mb-6 max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-moss">
          Free preview
        </p>
        <h1 className="mt-3 text-3xl font-medium leading-tight tracking-tight sm:text-5xl">
          {phase === "result"
            ? teaser
              ? "Your preview match"
              : "No preview match"
            : "Four questions. One matching idea."}
        </h1>
        {phase === "questions" && index === 0 ? (
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Answer four of the Money Map questions. You will see one idea and
            why it fits. The other matches stay hidden until you pay A$47 or
            leave your email on the next screen.
          </p>
        ) : null}
      </header>

      {phase === "loading" ? (
        <LoadingState label="Matching your answers" />
      ) : null}

      {phase === "questions" ? (
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            continueQuestions();
          }}
        >
          <ProgressIndicator
            value={index + 1}
            max={PREVIEW_QUESTIONS.length}
            label={`Question ${index + 1} of ${PREVIEW_QUESTIONS.length}`}
          />
          <QuestionContainer
            step={index + 1}
            total={PREVIEW_QUESTIONS.length}
            title={question.prompt}
          >
            <OptionSelector
              name={question.field}
              legend={question.prompt}
              options={question.options}
              value={selected}
              onChange={(value) => {
                if (typeof value === "string") {
                  selectAnswer(value);
                }
              }}
            />
            {questionError ? (
              <p role="alert" className="mt-4 text-sm text-danger">
                {questionError}
              </p>
            ) : null}
          </QuestionContainer>
          {loadError ? (
            <p role="alert" className="text-sm text-danger">
              {loadError}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              className="w-full sm:w-auto"
              onClick={() => {
                setQuestionError(null);
                setIndex((current) => Math.max(0, current - 1));
              }}
              disabled={index === 0}
            >
              Back
            </Button>
            <Button type="submit" className="w-full sm:w-auto">
              {index === PREVIEW_QUESTIONS.length - 1
                ? "See my preview match"
                : "Next"}
            </Button>
          </div>
        </form>
      ) : null}

      {phase === "result" ? (
        <div className="space-y-6">
          {teaser ? (
            <Card as="section" aria-labelledby="preview-teaser-name">
              <p className="text-sm font-medium uppercase tracking-[0.16em] text-moss">
                One preview match
              </p>
              <h2 id="preview-teaser-name" className="mt-3 text-2xl tracking-tight sm:text-3xl">
                {teaser.name}
              </h2>
              <p className="mt-4 text-base leading-relaxed">{teaser.why}</p>
            </Card>
          ) : (
            <EmptyState
              title="No preview match for these answers"
              description="Nothing in the current list clears the time and budget you chose at a cautious risk setting. You can change an answer. The paid assessment uses those same time and budget limits."
            />
          )}

          <p className="text-sm leading-relaxed text-muted">{ASSUMPTION}</p>

          <Card as="section" className="space-y-4">
            <h2 className="text-xl tracking-tight">Get the full Money Map</h2>
            <p className="text-sm leading-relaxed text-muted">
              A$47 once. After payment you answer all 12 questions. That Money
              Map includes your Top 3, scores, explanations and first actions.
            </p>
            <PaymentClickTracker tier="standard" location="free_preview">
              <Button href={standardHref} fullWidth>
                Get my Money Map — A$47
              </Button>
            </PaymentClickTracker>
          </Card>

          <Card as="section" className="relative space-y-4">
            <h2 className="text-xl tracking-tight">
              {teaser ? "Or see the preview Top 3 here" : "Save these answers"}
            </h2>
            {unlock ? (
              <div id="preview-unlocked" className="scroll-mt-24 space-y-4">
                <p role="status" className="leading-relaxed">
                  {unlockMessage(teaser, unlock.logged, savedCopy)}
                </p>
                {unlock.matches.length > 0 ? (
                  <ol className="space-y-4">
                    {unlock.matches.map((match) => (
                      <li key={`${match.rank}-${match.name}`} className="border-t border-line pt-4">
                        <p className="text-xs uppercase tracking-widest text-moss">
                          Preview rank 0{match.rank}
                        </p>
                        <h3 className="mt-1 text-lg">{match.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {match.why}
                        </p>
                      </li>
                    ))}
                  </ol>
                ) : null}
                <p className="text-sm leading-relaxed text-muted">
                  This list is from these four answers. It does not include
                  scores, first actions or the rest of the 12-question Money Map.
                </p>
              </div>
            ) : (
              <form
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  void submitEmail();
                }}
              >
                <p className="text-sm leading-relaxed text-muted">
                  {teaser
                    ? "Leave your email. We save it with these answers and this preview match, then show the preview Top 3 on this page. We don't send a results email."
                    : "Leave your email and we will save it with these answers. We don't send a results email, and there is no match to reveal for this combination."}{" "}
                  <Link href="/privacy" className="underline underline-offset-2">
                    Privacy policy
                  </Link>
                </p>
                <TextField
                  id="preview-email"
                  label="Email address"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  error={emailError}
                  required
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setEmailError(null);
                  }}
                />
                <label className="flex items-start gap-3 text-sm leading-relaxed">
                  <input
                    type="checkbox"
                    name="marketingConsent"
                    checked={marketingConsent}
                    onChange={(event) => setMarketingConsent(event.target.checked)}
                    className="mt-1 size-4 accent-[#95efc1]"
                  />
                  <span>
                    Send me occasional tips and offers from Money Finder.
                    Unsubscribe any time.
                  </span>
                </label>
                <div
                  aria-hidden="true"
                  className="absolute -left-[10000px] h-px w-px overflow-hidden"
                >
                  <label htmlFor="company-website">Company website</label>
                  <input
                    id="company-website"
                    name="company_website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(event) => setHoneypot(event.target.value)}
                  />
                </div>
                <Button type="submit" fullWidth disabled={submitting}>
                  {submitting
                    ? "Saving"
                    : teaser
                      ? "Show my preview Top 3"
                      : "Save my email and answers"}
                </Button>
              </form>
            )}
          </Card>

          <Button
            type="button"
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={() => {
              setPhase("questions");
              setUnlock(null);
              setTeaser(null);
              setIndex(PREVIEW_QUESTIONS.length - 1);
              setEmailError(null);
            }}
          >
            Change my answers
          </Button>
        </div>
      ) : null}
    </Container>
  );
}
