{
  "name": "money-finder-v10",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "stamp-brand": "python3 scripts/deploy_brand_assets.py",
    "start": "next start",
    "lint": "eslint",
    "test": "node --experimental-strip-types --test lib/assessment/flow.test.ts lib/assessment/persist.test.ts lib/assessment/reportStore.test.ts lib/site/publicSite.test.ts lib/ui/progress.test.ts lib/matching/match.test.ts lib/matching/normalizeAnswers.test.ts lib/matching/personas.test.ts lib/marketing/sideIncomePersonas.test.ts lib/marketing/sideIncomeGuides.test.ts lib/marketing/partnerProgram.test.ts lib/results/fromMatchReport.test.ts lib/results/incomeMilestones.test.ts lib/payment/handoff.test.ts lib/payment/verifySession.test.ts lib/payment/accessCookie.test.ts lib/payment/gate.test.ts lib/payment/webhook.test.ts lib/payment/checkoutWebhook.test.ts lib/payment/publicOrigin.test.ts lib/payment/publicLinks.test.ts lib/sheets/logPurchase.test.ts lib/sheets/logPreviewSignup.test.ts lib/share/referral.test.ts lib/catalog-import/validate.test.ts lib/payment/revalidateAccess.test.ts lib/payment/productTier.test.ts lib/results/premium/build.test.ts lib/share/social.test.ts lib/preview/matchPreview.test.ts lib/preview/handlers.test.ts lib/preview/rateLimit.test.ts lib/referrals/code.test.ts lib/referrals/checkoutLink.test.ts lib/referrals/auth.test.ts lib/referrals/ledger.test.ts lib/referrals/report.test.ts"
  },
  "dependencies": {
    "@vercel/analytics": "^2.0.1",
    "next": "16.3.3",
    "react": "19.2.8",
    "react-dom": "19.2.8",
    "recharts": "^3.10.1",
    "stripe": "^22.6.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.3.3",
    "tailwindcss": "^4",
    "typescript": "^5",
    "vercel": "^59.19.0"
  }
}