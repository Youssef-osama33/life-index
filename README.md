# LIFE-IDX v5 — Personal Operating System, Not Just a Tracker

<p align="center">
  <strong>A market-inspired, Arabic-first (RTL) Personal OS built with Next.js 15, Supabase, and Web Push — your daily discipline, projects, goals, and reading all compound in one place.</strong>
</p>

<p align="center">
  <a href="https://project-33yij.vercel.app/">Live Demo</a> •
  <a href="#key-features">Features</a> •
  <a href="#how-the-index-works">Index Engine</a> •
  <a href="#modules">Modules</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#setup--deployment">Setup</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat&logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/Supabase-Auth%20%26%20RLS-3ECF8E?style=flat&logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/PWA-Web%20Push-5A0FC8?style=flat" alt="PWA & Web Push" />
  <img src="https://img.shields.io/badge/UI-Arabic%20RTL%20%7C%20Dark%20%26%20Light-3dae8a?style=flat" alt="Arabic RTL" />
</p>

---

## Overview

**LIFE-IDX** replaces vague habit trackers with an objective, financial-style performance engine — then grows beyond a single daily score into a full personal workspace. Your daily discipline across **10 weighted life sectors** compounds into an open-ended market index starting at **1,000.00 points**, complete with All-Time Highs (ATH), Maximum Drawdown tracking, cross-sector correlation detection, and automated push reminders. Around that core, v5 adds a lightweight project tracker, long-term goals, a reading/memorization log, and a quick-capture inbox — so the same place you check in every night is also where you manage everything else you're building.

> **Live App:** [project-33yij.vercel.app](https://project-33yij.vercel.app/)

---

## Key Features

* **Market-Style Compounding Index (`LIFE-IDX`):** Starts at `1,000.00 PTS` and compounds daily based on session quality, tracking **ATH**, **Max Drawdown**, and a **Circuit Breaker** that surfaces a standalone, editable emergency recovery plan during losing streaks.
* **Neutral Rest Days:** Mark any day as a rest day — the index holds flat, the day is excluded from averages and correlations, and it neither breaks nor extends your streaks.
* **Achievement Streaks:** Automatic tracking of consecutive high-quality days, on-time Fajr prayer, and your all-time best run — rest days pass through them neutrally.
* **Automated Weekly Report:** A rolling 7-day summary (average quality, trend vs. the previous week, days logged vs. rest days, strongest sector) generated with no manual step.
* **Fast Daily Check-in (39 Core Metrics + Custom Questions):** Covers 10 weighted sectors totaling 100% using quantitative counters, reverse metrics (screen time), bell-curve sleep scoring, bonus points, and holiday/skip logic — plus a built-in builder in Settings to add custom questions dynamically.
* **10 Dedicated Sector Dashboards:** Each sector includes a 30-day trend chart, a radial-ring overview, sector-specific guidance, and an interactive action checklist.
* **Domino Correlation Engine:** Uses Pearson correlation across your logged (non-rest) sessions to surface hidden links (65%+ correlation) between sectors — e.g., how sleep impacts deep work.
* **Daily Journaling:** Dedicated writing space with mood/energy scores (1–5), tags, and instant search/filtering.
* **Automated Web Push Notifications:** Custom Service Worker + VAPID push delivery scheduled via cron (`type=auto`, Cairo timezone detection) for morning/evening Adhkar, midday focus prompts, and the 11:30 PM daily check-in reminder.
* **Privacy, Sync & Portability:** Supabase authentication with Row-Level Security (RLS), local 4-digit PIN lock, Dark & Light themes, JSON backup/import, and HTML5 Canvas `.png` summary card export.

---

## Modules

v5 is built as a set of modules around the daily index, each with its own data and its own on/off switch in Settings:

| Module | What it does |
| :--- | :--- |
| **Daily Check-in** | The core 10-sector quality score that drives the index (always on). |
| **Projects** | A card per project (status: active / paused / done, progress %, free-text notes) — built for tracking several parallel efforts at once. |
| **Goals** | Monthly or yearly goals with a target date and a progress bar; the nearest open goal surfaces on the home dashboard. |
| **Reading & Memorization (Library)** | A reading list for books, papers, and courses with page-based progress, plus an automatic Qur'an memorization summary (total pages, wird completion rate, current streak) derived straight from your daily answers — no extra question needed. |
| **Quick Capture** | A single always-visible box on the home screen to save a thought or task in a few seconds, with a short inline inbox list. |
| **Journal** | Free-form daily writing with mood, energy, and tags (always on). |

Toggle Projects, Goals, or Library off from **Settings → الموديولات المفعّلة** and they disappear from the sidebar and home dashboard without touching any data.

---

## How the Index Works

Every daily check-in produces a weighted quality score from `0%` to `100%` across your 10 sectors. That score moves the compounding index relative to a **60% neutral baseline**:

| Daily Quality Score | Daily Index Movement | Interpretation |
| :--- | :--- | :--- |
| **100%** | `+6.00%` | Peak execution day |
| **60%** | `0.00%` | Neutral baseline (hold) |
| **Below 60%** | Down to `-7.00%` | Drawdown / discipline slip |
| **Rest day** | `0.00%` (forced) | Neutral — excluded from averages too |

Daily logs automatically aggregate into a **52-week annual heatmap** without requiring duplicate weekly entry.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router), React 19 |
| **Styling** | Custom CSS Variables ("Ledger" design system — Arabic RTL layout, Dark & Light modes, radial-ring sector visualization) |
| **Database & Auth** | Supabase (PostgreSQL JSONB state, Auth, Row-Level Security) |
| **Notifications** | Web Push API (`web-push`), VAPID Keys, Custom Service Worker (`public/sw.js`) |
| **Scheduling** | External HTTP Cron (`cron-job.org`) with `Africa/Cairo` auto-routing |
| **Exports** | HTML5 Canvas (`.png` summary card), JSON backup |
| **Deployment** | Vercel |

---

## Project Structure

```text
├── app/
│   ├── api/push/
│   │   ├── send/route.js        # Scheduled push dispatcher (supports type=auto)
│   │   └── test/route.js        # Authenticated test notification endpoint
│   ├── globals.css              # "Ledger" design tokens, Dark/Light themes, responsive RTL layout
│   ├── layout.jsx               # Root layout, fonts (Cairo & Mono), PWA metadata
│   └── page.jsx                 # App shell, state hydration, cloud sync, PIN lock, routing
├── components/
│   ├── HomeDashboardView.jsx    # Home overview: quick capture, market sparkline, streaks, weekly report
│   ├── DailyCheckinView.jsx     # Daily check-in form + neutral rest-day toggle
│   ├── LifeIndexView.jsx        # Market chart, KPIs, Domino radar, radial sector rings & 52-week heatmap
│   ├── SectorDetailView.jsx     # Per-sector 30-day chart & editable action plans
│   ├── ProjectsView.jsx         # Project tracker (status, progress, notes)
│   ├── GoalsView.jsx            # Long-term goals (monthly/yearly) with progress
│   ├── LibraryView.jsx          # Reading list + automatic Qur'an memorization summary
│   ├── QuickCapture.jsx         # Always-on quick-note inbox widget
│   ├── JournalView.jsx          # Daily journal with mood, energy, tags & search
│   ├── SettingsView.jsx         # Weights, emergency plan, module toggles, custom questions, push & backups
│   ├── Sidebar.jsx              # Responsive desktop sidebar / mobile drawer (module-aware)
│   └── AuthModal.jsx            # Supabase authentication modal
├── lib/
│   ├── constants.js             # 10 sectors, default daily questions, module option lists
│   ├── engine.js                # Index compounding math, streaks, weekly report, Pearson correlation & exports
│   ├── storage.js               # Validation, localStorage & Supabase sync helpers (incl. new modules' data)
│   ├── pushClient.js            # Service Worker registration & subscription logic
│   └── supabase.js              # Supabase client initialization
└── public/
    ├── manifest.json            # PWA manifest
    ├── sw.js                    # Service Worker for background Web Push
    └── icon.svg                 # App icon
```

---

## Setup & Deployment

### 1. Clone & Install

```bash
git clone https://github.com/Youssef-osama33/life-index.git
cd life-index
npm install
```

### 2. Configure Supabase Tables

Run the following SQL in your Supabase SQL Editor to create the RLS-protected tables:

```sql
-- User state storage
CREATE TABLE IF NOT EXISTS public.user_life_state (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_life_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own life state"
  ON public.user_life_state FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Web Push subscriptions
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint text UNIQUE NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own push subscriptions"
  ON public.push_subscriptions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

> Existing users upgrading from v3/v4: no migration script is needed — daily logs and journal entries load as-is, and the new `projects`, `goals`, `library`, `quickNotes`, and `emergencyPlan` fields default to empty on first load.

### 3. Environment Variables

Generate VAPID keys via `npx web-push generate-vapid-keys`, then create `.env.local` (and add the same variables in Vercel):

| Variable | Visibility | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret | Server-only key for sending scheduled push alerts |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Public | VAPID public key for browser push subscription |
| `VAPID_PRIVATE_KEY` | Secret | VAPID private key for signing push payloads |
| `CRON_SECRET` | Secret | Random secret token to protect `/api/push/send` |

### 4. Run Locally

```bash
npm run dev
```

### 5. Schedule Push Notifications (Optional)

Create a free job on `cron-job.org` set to your local timezone (e.g., `Africa/Cairo`) targeting:

```text
https://your-domain.vercel.app/api/push/send?type=auto&secret=YOUR_CRON_SECRET
```

Example crontab expression for 5 daily prompts (`07:30`, `10:30`, `14:30`, `18:30`, `23:30`):

```text
30 7,10,14,18,23 * * *
```

---

## Author

Built by **Youssef Osama** — [GitHub](https://github.com/Youssef-osama33)
