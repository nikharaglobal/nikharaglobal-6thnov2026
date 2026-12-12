# Nikhara Global

A responsive, original accounting-services website for US businesses. Built with HTML, CSS, and JavaScript; no framework, build step, paid theme, or server is required.

## Open locally

Open `dist/index.html` in a browser, or run the following from this project folder:

```powershell
python -m http.server 4173 --directory dist
```

Then visit `http://localhost:4173`.

## Website contents

- Five core services: Transactional Bookkeeping, Compliance & Reporting, Financial Planning & Analysis, Payroll Support, and Accounts Payable & Receivable.
- Suggested extensions: Catch-up Bookkeeping, Month-end Close Support, and Cash-flow Forecasting.
- QuickBooks, Sage, Xero, and Zoho Books support tabs.
- A service finder, three complete educational articles, resource filters, FAQ, and inquiry preparation.
- Responsive navigation, keyboard controls, accessible dialogs, reduced-motion support, privacy information, and website terms.

## Contact and inquiries

The business name is **Nikhara Global**. The contact address is **support@nikharaglobal.com**.

The form prepares an email; it does not send or save submissions to a server. Visitors review the prepared inquiry and send it in their own email app, or copy it into webmail. The confirmation explicitly says the message has not yet been sent. No third-party form account or API key is needed. A managed form service or backend can be added later if automatic delivery is required.

## Edit the website

- `dist/index.html`: page structure, navigation, form, and visible copy.
- `dist/styles.css`: colors, fonts, layouts, and responsive styling.
- `dist/app.js`: service details, articles, software tabs, filters, finder, inquiries, and policy dialogs.
- `dist/assets/`: local stock photos and original SVG favicon.
- `.openai/hosting.json`: existing Sites identity and static deployment configuration. Preserve its project ID when updating this same Site.

The site requests Manrope and DM Sans from Google Fonts. Local system sans-serif fonts are used when those requests are unavailable. Photography is stored locally; see `ASSET-SOURCES.md` for image sources. Product names identify the supported tools and do not assert certification or partnership. Stock images illustrate the service and do not represent actual personnel or clients. No client testimonials or performance statistics are invented.

## Hosting and portability

The site is configured for Sites hosting. The `dist` folder can also be hosted by any static host. Keep a backup of it to preserve portability.

For a separate free-tier hosting option, Cloudflare Pages supports direct uploads. Create a Cloudflare account, choose Workers & Pages → Create application → Pages → Direct Upload, and upload the contents of `dist` (or a ZIP with `index.html` at its root). No build command is required. Cloudflare supplies a `pages.dev` address. See the current official instructions and pricing:

- https://developers.cloudflare.com/pages/get-started/direct-upload/
- https://developers.cloudflare.com/pages/functions/pricing/

Free plans, usage limits, and provider terms can change; no provider's lifetime availability is guaranteed. A custom domain is optional and has its own registration and renewal costs. Automatic inquiry delivery would be a separate integration.

## Content basis

The user requested a site with a service-first structure inspired by https://bookeepingglobal.com/. Nikhara Global has its own design, wording, logo treatment, imagery, and interactions. Accounting resource articles provide general educational information; engagements, professional requirements, and service scope must be agreed separately.
