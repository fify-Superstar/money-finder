"use client";

import { useEffect, useState } from "react";
import { MoneyMapView } from "@/components/results/MoneyMapView";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import {
  ASSESSMENT_RETAKE_HREF,
  readStoredAssessment,
} from "@/lib/assessment/persist";
import { readSavedReport } from "@/lib/assessment/reportStore";
import { isCanonicalCatalogLoaded } from "@/lib/matching/catalog";
import {
  answersForMatching,
  buildMoneyMapInsight,
  matchAssessmentSafely,
} from "@/lib/matching/match";
import { moneyMapFromMatchReport } from "@/lib/results/fromMatchReport";
import { premiumFromMatchReport } from "@/lib/results/premium/build";
import type { PaidProductTier } from "@/lib/payment/verifySession";
import type { MatchReport } from "@/lib/matching/types";

type ResultsView =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "catalog-missing"; firstName: string }
  | { status: "error"; firstName: string }
  | { status: "ready"; report: MatchReport; insight: string };

export function ResultsWorkspace({
  sessionId = null,
  productTier = "standard",
}: {
  sessionId?: string | null;
  productTier?: PaidProductTier;
}) {
  const [view, setView] = useState<ResultsView>({ status: "loading" });

  useEffect(() => {
    const inThisTab = readStoredAssessment();
    const saved = readSavedReport(sessionId);
    const stored = inThisTab?.step === "complete" ? inThisTab : saved;
    const answers = answersForMatching(stored);

    if (!answers) {
      setView({ status: "missing" });
      return;
    }

    if (!isCanonicalCatalogLoaded()) {
      setView({
        status: "catalog-missing",
        firstName: answers.firstName.trim() || "there",
      });
      return;
    }

    const matched = matchAssessmentSafely(answers);
    if (!matched.ok) {
      setView({
        status: "error",
        firstName: answers.firstName.trim() || "there",
      });
      return;
    }
    const report = matched.report;
    const rank1 = report.top3[0];
    setView({
      status: "ready",
      report,
      insight: rank1
        ? buildMoneyMapInsight(answers.firstName, rank1)
        : `${answers.firstName.trim() || "There"}, none of the listed opportunities currently meet your hard constraints for budget, time, and risk.`,
    });
  }, [sessionId]);

  if (view.status === "loading") {
    return <LoadingState label="Loading your Money Map" />;
  }

  if (view.status === "missing") {
    return (
      <EmptyState
        title="No completed assessment yet"
        description="Finish the assessment to generate your personalised Top 3 Money Map. This page does not keep an in-progress questionnaire open."
        action={
          <Button href="/assessment" variant="secondary">
            Go to assessment
          </Button>
        }
      />
    );
  }

  if (view.status === "error") {
    return (
      <ErrorState
        title={`We could not build your Money Map, ${view.firstName}`}
        message="Your answers are still on this device. Review them and submit again. Nothing was emailed."
        action={
          <Button href="/assessment" variant="secondary">
            Review assessment
          </Button>
        }
      />
    );
  }

  if (view.status === "catalog-missing") {
    return (
      <EmptyState
        title={`Thanks, ${view.firstName}`}
        description="Your completed assessment is saved on this device. We could not generate your Money Map right now. Please try again in a moment."
        action={
          <Button href="/assessment" variant="secondary">
            Review assessment
          </Button>
        }
      />
    );
  }

  const map = moneyMapFromMatchReport(view.report, view.insight);

  if (map.matches.length === 0) {
    return (
      <EmptyState
        title="No matches this time"
        description="None of the current opportunities fit the budget, time, and risk you shared. You can review your answers and try again."
        action={
          <Button href={ASSESSMENT_RETAKE_HREF} variant="secondary">
            Retake assessment
          </Button>
        }
      />
    );
  }

  return (
    <MoneyMapView
      map={map}
      premium={
        productTier === "premium" ? premiumFromMatchReport(view.report) : null
      }
    />
  );
}
