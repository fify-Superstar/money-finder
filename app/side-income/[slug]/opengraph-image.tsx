import { ImageResponse } from "next/og";
import { sideIncomeGuideBySlug } from "@/lib/marketing/sideIncomeGuides";
import { sideIncomePersonaBySlug } from "@/lib/marketing/sideIncomePersonas";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const persona = sideIncomePersonaBySlug(slug);
  const guide = sideIncomeGuideBySlug(slug);
  return [
    {
      id: "share",
      alt:
        persona?.imageAlt ??
        guide?.imageAlt ??
        "Money Finder. Ranked fits, not a promise of income.",
      size,
      contentType,
    },
  ];
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const persona = sideIncomePersonaBySlug(slug);
  const guide = sideIncomeGuideBySlug(slug);
  const headline = persona?.headline ?? guide?.headline ?? "Money Finder";
  const eyebrow = persona
    ? `FICTIONAL EXAMPLE · ${persona.audienceLabel.toUpperCase()}`
    : (guide?.eyebrow ?? "MONEY FINDER");
  const matches = persona?.map.matches ?? [];
  const guideIdeas = guide?.ideas.slice(0, 3) ?? [];
  const panelLabel = persona ? "SAMPLE MONEY MAP" : "ON THIS PAGE";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#102c22",
        color: "#fffaf0",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          width: "58%",
          display: "flex",
          flexDirection: "column",
          padding: "56px 48px",
        }}
      >
        <div
          style={{
            display: "flex",
            color: "#8ae1ac",
            fontSize: 22,
            letterSpacing: 4,
          }}
        >
          MONEY FINDER
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 36,
            fontSize: 28,
            letterSpacing: 2,
            color: "#c6d6ca",
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 18,
            fontSize: headline.length > 34 ? 48 : 58,
            fontWeight: 700,
            lineHeight: 1.08,
          }}
        >
          {headline}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: "auto",
            fontSize: 24,
            color: "#8ae1ac",
          }}
        >
          www.moneyfinderapp.com
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 14,
            fontSize: 20,
            color: "#c6d6ca",
          }}
        >
          Ranked fits, not a promise of income.
        </div>
      </div>
      <div
        style={{
          width: "42%",
          display: "flex",
          flexDirection: "column",
          background: "#f6f1e5",
          color: "#182c22",
          margin: 28,
          borderRadius: 28,
          padding: "28px 26px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 18,
            letterSpacing: 2,
            color: "#276045",
          }}
        >
          {panelLabel}
        </div>
        {persona ? (
          matches.length === 0 ? (
            <div style={{ display: "flex", marginTop: 28, fontSize: 28 }}>
              No ranked fit for these answers.
            </div>
          ) : (
            matches.map((match, index) => (
              <div
                key={match.rank}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginTop: index === 0 ? 26 : 0,
                  paddingTop: 16,
                  paddingBottom: 16,
                  borderTop: "1px solid #d5d9cc",
                }}
              >
                <div style={{ display: "flex", fontSize: 16, color: "#276045" }}>
                  {`0${match.rank} · FIT ${match.score}`}
                </div>
                <div
                  style={{
                    display: "flex",
                    marginTop: 6,
                    fontSize: 28,
                    fontWeight: 700,
                    lineHeight: 1.2,
                  }}
                >
                  {match.name}
                </div>
              </div>
            ))
          )
        ) : (
          guideIdeas.map((idea, index) => (
            <div
              key={idea.name}
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: index === 0 ? 26 : 0,
                paddingTop: 16,
                paddingBottom: 16,
                borderTop: "1px solid #d5d9cc",
              }}
            >
              <div style={{ display: "flex", fontSize: 16, color: "#276045" }}>
                {`0${index + 1}`}
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: 6,
                  fontSize: 26,
                  fontWeight: 700,
                  lineHeight: 1.2,
                }}
              >
                {idea.name}
              </div>
            </div>
          ))
        )}
      </div>
    </div>,
    { ...size },
  );
}
