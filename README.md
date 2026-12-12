# Noora

> A calm, cycle-aware Ramadan companion for Muslim women — unbroken streaks, quiet worship, and smart Qada scheduling.

Built for the **BuildGood Ramadan Global Buildathon** (Track 03: Productivity).

![Noora — Worship, Home & Make-Up](docs/preview.jpg)

---

## Application Architecture

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart TD
    subgraph Client["Client Layer - Vite 6 + React 18 PWA"]
        Browser["Mobile and Desktop Browser"]
        SW["Service Worker and Manifest"]
    end
    subgraph App["Application Layer - TypeScript SPA"]
        Screens["Core Screens: Home, Worship, Make-Up"]
        State["React Contexts: Planner and Audio"]
        Scheduler["Qada Scheduler and ICS Export"]
    end
    subgraph Data["Data Layer - On-Device Only"]
        LocalStore[("localStorage")]
        DuasBundle[("Bundled Duas Data")]
    end
    subgraph Proxy["Serverless Proxy Layer - Vercel /api"]
        QuranApi["Quran Audio and Chapters Proxy"]
        CampApi["LaunchGood Campaigns Proxy"]
        QafApi["Qaf Fiqh Search Proxy"]
    end
    subgraph External["External Partner APIs"]
        QF["Quran Foundation API"]
        LG["LaunchGood API"]
        Qaf["Qaf Classical Books API"]
    end

    Browser -->|"loads"| Screens
    Browser -.->|"caches assets"| SW
    Screens -->|"reads and updates"| State
    Screens -->|"generates plan"| Scheduler
    State -->|"persists state"| LocalStore
    Screens -->|"offline lookup"| DuasBundle
    State -->|"audio stream"| QuranApi
    Screens -->|"campaign list"| CampApi
    Screens -->|"fiqh query"| QafApi
    QuranApi -->|"OAuth2 HTTPS"| QF
    CampApi -->|"HTTPS"| LG
    QafApi -->|"API key HTTPS"| Qaf
```

### Technology Stack Summary

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Client / UI | React + React DOM | 18.3.1 | Component-based mobile-first UI and desktop showcase |
| Build Tooling | Vite + TypeScript | 6.0.3 / 5.6.3 | Dev server, type checking, and optimized production bundle |
| Icons | lucide-react | 0.468.0 | Crisp UI iconography across screens and sheets |
| PWA Shell | Web App Manifest + Service Worker | native | Installable standalone app with 192px and 512px icons |
| On-Device Storage | localStorage | browser API | Private persistence for calendar, streak, dhikr, duas, and cycle |
| Serverless Proxies | Vercel Functions (`/api/*`) | serverless TS | Secure server-side proxies for partner APIs |

## Component Relationships

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart LR
    subgraph PresentationLayer["Presentation"]
        cApp["AppShell"]
        cHeader["AppHeader"]
        cNav["BottomNav"]
        cHome["ContinuityScreen"]
        cWorship["IbadahScreen"]
        cMakeup["QadaScreen"]
        cSheets["Sheets: Duas, Sadaqah, Qaf, Share, Surah"]
    end
    subgraph BusinessLayer["Business Logic and State"]
        cPlanner["PlannerContext"]
        cAudio["AudioContext"]
        cSched["qadaScheduler"]
        cPartner["partnerApis"]
    end
    subgraph DataAccessLayer["Data Access"]
        cDuas["duas.ts"]
        cStorage[("localStorage")]
    end
    subgraph InfraLayer["Infrastructure"]
        cPortal["sheetPortal"]
        cProxy["Vercel /api Proxies"]
    end

    cApp -->|"renders"| cHeader
    cApp -->|"renders"| cNav
    cApp -->|"routes tab"| cHome
    cApp -->|"routes tab"| cWorship
    cApp -->|"routes tab"| cMakeup
    cHome -->|"reads state"| cPlanner
    cHome -->|"computes streak"| cSched
    cWorship -->|"reads state"| cPlanner
    cWorship -->|"controls playback"| cAudio
    cWorship -->|"opens"| cSheets
    cMakeup -->|"reads state"| cPlanner
    cMakeup -->|"builds schedule"| cSched
    cSheets -->|"loads duas"| cDuas
    cSheets -->|"queries"| cPartner
    cAudio -->|"fetches audio"| cPartner
    cPlanner -->|"saves"| cStorage
    cPartner -->|"calls"| cProxy
    cPortal -.->|"portals into phone frame"| cSheets
```

A **Vite + React + TypeScript PWA** backed by lightweight Vercel Serverless proxies (`/api/*`) and persistent local-only state (`localStorage` — no account or cloud tracking required).

- **Native mobile experience** (`< 768px`) with full-bleed layout and bottom navigation.
- **Desktop showcase layout** (`>= 1120px`) displaying the app inside a centered iPhone frame with editorial feature panels.
- **Suhoor Dark Mode** (default) and high-contrast **Daylight Light Mode**.

### 3 Core Screens
1. **Home** (`src/screens/ContinuityScreen.tsx`)
   - **Growing Olive Tree Scene** (`src/components/SanctuaryMascot.tsx`) — Multi-stage watercolor olive tree & lantern illustration (light and dark variants) that grows with her through Ramadan and never withers on rest days.
   - **Continuity Streak** (`src/components/LanternMascot.tsx`) — Counts backward from the current Ramadan day; **Fasted**, **Exempt**, and **Travel** keep her streak unbroken, while **Skipped** resets it and adds a Qada fast.
   - **30-Day Ramadan Calendar** — Tap any day to update status (`Fasted`, `Exempt`, `Travel`, or `Skipped`), with predicted cycle windows softly shaded ahead of time.
   - **Private Share Card** (`src/components/ShareCardSheet.tsx`) — One-tap progress card triggered from the streak card, with zero cycle details exposed.
2. **Worship** (`src/screens/IbadahScreen.tsx`)
   - **Illustrated Worship Tiles** (`public/worship/`) — Matching dark & light minimalist watercolor artwork for **Dhikr**, **Duas**, **Sadaqah**, and **Ask Qaf**.
   - **Dhikr Counter** — Tap-anywhere sheet with a glowing **33-bead ring** and preset tasbeehs (starting with *Normal Tasbeeh*).
   - **Authentic Duas** (`src/components/DuasSheet.tsx`, `src/data/duas.ts`) — Full-width **My Duas** personal collection plus a 2-column grid of cited Quran & Sunnah categories with Arabic, transliteration, English, and copy support.
   - **Quran Audio Player** (`src/components/MiniPlayer.tsx`, `src/components/SurahPickerSheet.tsx`) — Streaming recitation and search across all 114 surahs.
   - **Sadaqah** (`src/components/SadaqahSheet.tsx`) — Meal tracker paired with live LaunchGood campaigns.
   - **Ask Qaf** (`src/components/FiqhQuickCheckSheet.tsx`) — Classical Islamic text search backed by Qaf with editorial cited excerpts and keyword-matched offline fallbacks.
3. **Make-Up / Qada** (`src/screens/QadaScreen.tsx`)
   - Total owed counter (Ramadan exempt/travel/skipped days + past-year backlog stepper).
   - 4 cadence options: `Mon & Thu`, `6 Shawwal` (pairs with Sunnah fast), `Ayyam al-Beed`, and `Sprint`.
   - **Cycle-Aware Auto-Scheduler** (`utils/qadaScheduler.ts`) — Automatically schedules make-up fasts around **Eid** and her next calculated cycle, customizable via **Edit Cycle** / **Set Cycle**, with one-tap **Add to Cal** (`.ics` export for Apple & Google Calendar).

---

## Integrations & Serverless Proxies

All external API credentials stay server-side in `/api/*` (never exposed to the client bundle):

| Endpoint | Purpose | Fallback |
| --- | --- | --- |
| `api/quran-audio.ts` | Quran Foundation OAuth2 audio stream proxy | — |
| `api/chapters.ts` | Surah metadata / chapter listing | — |
| `api/campaigns.ts` | LaunchGood campaigns proxy | Zero-key public LaunchGood links |
| `api/qaf-fiqh.ts` | Qaf API classical Arabic book search | Keyword-matched offline fiqh references |

Authentic Duas (`src/data/duas.ts`) are bundled locally for instant offline access with citations to the Quran, *Sahih al-Bukhari*, *Sahih Muslim*, *Sunan Abi Dawud*, *Jami' at-Tirmidhi*, *Sunan Ibn Majah*, *Sahih Ibn Hibban*, and *Hisn al-Muslim*.

---

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### Environment Variables

Copy `.env.example` to `.env` for local testing (and add the same keys in **Vercel → Project Settings → Environment Variables** before deploying):

- `QURAN_FOUNDATION_CLIENT_ID` / `QURAN_FOUNDATION_CLIENT_SECRET` (optional `QURAN_FOUNDATION_ENV`)
- `LAUNCHGOOD_CLIENT_ID` / `LAUNCHGOOD_CLIENT_SECRET` (or `LAUNCHGOOD_ACCESS_TOKEN`)
- `QAF_API_KEY`

To test `/api/*` serverless routes locally, run `vercel dev`.

### Typecheck & Production Build

```bash
npm run typecheck
npm run build
npm run preview
```
