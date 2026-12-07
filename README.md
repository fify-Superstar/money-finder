[README.md.txt](https://github.com/user-attachments/files/35976992/README.md.txt)
# Money Finder V10

Customer-facing web app for the Money Finder assessment and personalised Top 3 Money Map.

**Status:** Unpaid private demo until `STRIPE_PAYMENT_LINK_URL` is set. Payment is verified server-side; the browser is never treated as proof of payment.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS.

## Checks

```bash
npm test
npm run build
```

## Local development

```bash
npm run dev
```

Copy `.env.example` to `.env.local` and fill values locally. Do not commit secrets.

This project’s `APP_URL` is `http://localhost:3010`. Start the app on that port:

```bash
npx next dev -p 3010
```

Until `STRIPE_PAYMENT_LINK_URL` is set, the app stays an unpaid private demo. A$19 / “Pay once” copy stays off until a real Stripe TEST payment is verified end-to-end.

### Stripe TEST payment (when you are ready)

Required in `.env.local` (never commit these):

- `STRIPE_PAYMENT_LINK_URL` — TEST Payment Link from Stripe Dashboard
- `STRIPE_SECRET_KEY` — `sk_test_...` only
- `STRIPE_WEBHOOK_SECRET` — `whsec_...` from CLI or Dashboard
- `PAYMENT_ACCESS_SECRET` — local HMAC secret for the access cookie
- `APP_URL=http://localhost:3010`

Payment Link success URL in Stripe Dashboard:

```text
http://localhost:3010/success?session_id={CHECKOUT_SESSION_ID}
```

If Stripe CLI is installed, forward webhooks with:

```bash
stripe listen --forward-to http://localhost:3010/api/stripe/webhook
```

Copy the printed `whsec_...` into `.env.local` and restart the app. Do not paste secrets into chat.

Access is granted only after the server retrieves the Checkout Session and Stripe reports `status=complete` and `payment_status=paid`. Query parameters, `sessionStorage`, and React state are not proof of payment.

## Creator referrals

A creator link is any public page with `?ref=` and a code of lowercase letters, digits, and hyphens, up to 32 characters. For example: `https://www.moneyfinderapp.com/?ref=your-code` or `https://www.moneyfinderapp.com/preview?ref=your-code`. The code is stored for 30 days. The latest valid code replaces the previous one. Invalid values are ignored.

When that cookie is present, the A$47 and A$97 Payment Links both gain `client_reference_id`. The links, the A$47 and A$97 prices, promo codes, and the A$0 tester coupon are otherwise unchanged. Tester checkouts, including a paid A$0 FEEDBACK47 session, are logged and are not commissionable. The report counts both tiers: commission is the creator's rate (30% by default) on the amount paid, GST included, so a A$97 sale earns A$29.10 and a A$47 sale A$14.10.

Add a creator in `lib/referrals/creators.ts` (`code`, `displayName`, `commissionRate`). The private report is `/admin/referrals` (set `ADMIN_REPORT_TOKEN`). The admin cookie stores an HMAC of that token, not the token itself. Purchase and refund rows are posted to `GOOGLE_SHEETS_LOG_URL` when that URL is set. Point the purchase-log webhook at `POST /api/webhooks/stripe` and enable `checkout.session.completed` and `charge.refunded`.

The durable log is that Google Sheet. No extra paid service is required. Apps Script cannot read the `Authorization` header, so the report's GET appends `?token=` from `GOOGLE_SHEETS_LOG_TOKEN`. Put the same value in the script property `LOG_TOKEN`. POST still sends `Authorization: Bearer`. Deploy the script as a web app (execute as you, anyone with the link). Paste this as the script:

```javascript
var TOKEN_PROPERTY = "LOG_TOKEN";

function doPost(e) {
  var body = {};
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false });
  }
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
    JSON.stringify(body),
  ]);
  return json_({ ok: true });
}

function doGet(e) {
  var expected =
    PropertiesService.getScriptProperties().getProperty(TOKEN_PROPERTY) || "";
  var provided = (e && e.parameter && e.parameter.token) || "";
  if (!expected || provided !== expected) {
    return json_({ error: "unauthorised" });
  }
  var rows = SpreadsheetApp.getActiveSpreadsheet()
    .getSheets()[0]
    .getDataRange()
    .getValues();
  var records = [];
  for (var i = 0; i < rows.length; i++) {
    var cell = String(rows[i][0] || "");
    if (cell.charAt(0) !== "{") continue;
    try {
      records.push(JSON.parse(cell));
    } catch (err) {}
  }
  return json_({ records: records });
}

function json_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
```

## Notes

- Do not add Stripe secret keys, API keys, or other secrets to source files.
- Do not use real customer data.
- Matching logic follows the validated Money Finder V9 specification.
