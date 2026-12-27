# GrowthFlow

GrowthFlow is a local CRM and marketing automation demo for Indonesian agencies. Follow an Instagram inquiry through the sales pipeline, then trace the signed contract back to the campaign that brought the client in.

[30-second video (MP4)](docs/demo/GrowthFlow.mp4) · [Walkthrough](#project-demo) · [Architecture](#system-architecture) · [Setup](#installation-and-setup) · [Panduan Bahasa Indonesia](README.id.md)

![GrowthFlow sales dashboard showing the seven-day trend, follow-up agenda and active deals with fictional data](docs/qa/home.png)

## What happens when a client replies?

A manager approves a campaign. One minute before the scheduled email, the client replies to a proposal. GrowthFlow stops the follow-up, records the reason and gives the sales rep a task to read the reply. The demo clock lets you replay the same minute under different conditions.

| Situation | Expected result | Implementation |
| --- | --- | --- |
| The client replies after the proposal | The scheduled job stops and the rep gets one reading task. | [Reply handler](server/reply.ts) |
| Consent changes after approval | The job checks the current consent and blocks delivery. | [Eligibility checks](server/automation.ts) |
| The job is processed again | Each job can have at most one simulated email. | [Database constraints](prisma/schema.prisma) |

[Inspect the F13 tests](tests/core.test.ts) or [try the scenario](#project-demo).

Switch roles across two sample workspaces. The interface uses Indonesian, rupiah and Jakarta time (WIB).

**Keep the demo on loopback and use fictional data.** Anyone with access can switch roles. Ad traffic, WhatsApp, invitations and email delivery are simulated. The app records contract value without processing payments.

## Tech stack

| Layer | Tools |
| --- | --- |
| Web application | Next.js 16 App Router, React 19, TypeScript 5.9 |
| Interface | Tailwind CSS 3, custom CSS, Lucide, Recharts, locally hosted Inter |
| Data and validation | SQLite, Prisma 6, Zod 3 |
| Verification | ESLint, Vitest, Playwright, axe-core |
| Product video | [Remotion 4 project](growthflow-video/README.md) with its own lockfile |

## Key features

- **Lead capture and attribution.** Record UTM parameters, preserve the original inquiry and track email and WhatsApp consent separately.
- **Shared inbox.** Claim conversations, confirm contact matches and review suggested services, budgets and deadlines alongside the original message. Extraction uses local pattern matching.
- **Sales pipeline.** Qualify leads, assign tasks, move cards, schedule appointments and record won or lost deals. Marking a proposal as sent starts a two-business-day follow-up timer.
- **Campaign review.** Managers review a specific message and recipient list. The app rechecks eligibility when the job is due.
- **Reporting.** Filter by acquisition campaign, source, owner and date. Open a metric to inspect the underlying transactions. Win rate uses closed deals only.

## System architecture

| Location | Responsibility |
| --- | --- |
| [`app/`](app/) and [`ui/`](ui/) | Render the dashboard, inbox, pipeline and [inquiry form](app/demo/permintaan/page.tsx). |
| [`POST /api`](app/api/route.ts) | Accept JSON actions, handle the demo session cookie and return results or validation errors. |
| [`server/`](server/) | Check roles and ownership, validate actions and execute changes in Prisma transactions. [Stale workspace revisions](server/service.ts) return HTTP 409. |
| [`lib/`](lib/) | Extract message details, evaluate segments and calculate reports from the data visible to each role. |
| [Prisma schema](prisma/schema.prisma) | Relate contacts, leads, deals and jobs. Unique constraints limit each lead to one deal and each job to one simulated email. |

Each workspace has a virtual clock. Advancing it or processing due jobs runs the [eligibility checks](server/automation.ts) and records each decision locally. See the [data model and automation diagrams](docs/MVP.md#relasi-data).

## Development process

The [HTML prototype](GrowthFlow-Preview.html) guides the UI. The [verification matrix](docs/MVP.md) maps 14 workflows to screens, server rules and tests. [Vitest](tests/core.test.ts) covers transactions and role boundaries. [Playwright](e2e/demo.spec.ts) checks the sales journey, responsive layouts and accessibility.

### Engineering lessons

- A saved recipient list preserves what a manager approved. A fresh consent check prevents an outdated approval from triggering an email.
- A workspace sequence number distinguishes a reply before a proposal from one after it, even when both share the same virtual timestamp.
- New leads use inquiry dates, wins use closing dates, and active deals describe the current pipeline.

### Future improvements

- Review dependency advisories and add authenticated accounts and workspace membership controls before considering shared hosting.
- Extend keyboard and screen-reader testing beyond automated browser checks.

## Installation and setup

Use **Node.js 22.x (22.13 or newer)** and npm. Run these commands from the repository root to install the app and the video project. The root TypeScript build also checks the video source.

```sh
npm ci --ignore-scripts
npm --prefix growthflow-video ci --ignore-scripts
npm run setup
```

Setup generates Prisma Client, [initializes SQLite](prisma/migrations/001_init/migration.sql) and seeds the demo. Rerunning it preserves your work. The first install needs access to npm and Prisma engine downloads. Windows x64 scripts use the optional bundled Node 22 runtime when available.

## Environment configuration

Setup copies [`.env.example`](.env.example) to `.env` only when missing. It disables Next.js telemetry. No API keys or database credentials are required.

Leave `GF_DATABASE` unset for normal use. The demo persists in `.local/growthflow.db`. Unit and browser tests use `.local/unit.db` and `.local/browser.db` respectively.

## Running the project

```sh
npm run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000/). If the port is busy, run `npm run dev -- --port 3010`. To serve the optimized build locally, stop the dev server, run `npm run build`, then `npm start`.

### Verification

[GitHub Actions](.github/workflows/ci.yml) runs these checks on pull requests targeting `main` and on pushes to `main`. Each run starts with a fresh SQLite database and tests the demo in Chromium. No external messaging services or credentials are needed.

For local verification, stop the development server before building. Run the following checks from the repository root.

```sh
npm run lint
npm run typecheck
npm --prefix growthflow-video run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright starts a local server on port 3217. It uses Microsoft Edge at its standard Windows path when available. Otherwise, install Chromium with `npx playwright install chromium` before running the browser tests. These tests refresh screenshots in [`docs/qa/`](docs/qa/).

## Project demo

[Product video](docs/demo/GrowthFlow.mp4) · [Inbox](docs/qa/inbox.png) · [Pipeline](docs/qa/board.png) · [Tablet](docs/qa/768.png) · [Mobile](docs/qa/390.png)

1. Start as **Nara Putri** in Studio Akar. Select **Mulai demo Rani** and follow the 13-step guide. Submit the sample form, claim the conversation and review Rani’s Rp15 million budget.
2. Create a deal, enter `12000000` as the offer and mark it sent. Switch roles from the sidebar. Submit the sample campaign as **Sari Ayu** and approve it as **Adi Bima**.
3. Return to Nara. In **Otomasi**, select **1 menit sebelum jadwal**. Simulate Rani’s reply in the inbox, then advance **+1 menit**. The outbox stays empty and Sales gets a task to read the reply.
4. Follow the guide to close the deal. Open **Ringkasan → Buka laporan**, filter by `web-desember` and inspect the Rp12 million contract separately from the original budget.

Use **Ctrl+K** or **Cmd+K** to search. Press **Esc** to close a dialog.

**Reset deletes changes in both demo workspaces**, including sessions and virtual time. To replay the scenario, use **Pengaturan Demo → Reset demo** in Studio Akar or run `npm run demo:reset` for an immediate reset.
