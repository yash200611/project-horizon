# Project Horizon

Interactive competitive review of Horizon Roofing & Restoration for Hillandale Advisors, prepared by Yashovardhan Saraswat. Research snapshot dated 18 December 2026.

## Local preview

Open Project-Horizon.code-workspace in VS Code and run the Preview Project Horizon task. Alternatively run `python3 -m http.server 8471 --bind 127.0.0.1` at the repository root and visit http://127.0.0.1:8471.

## Editing

- index.html contains navigation and the report download.
- app.js renders the dashboard, peer profiles, calculator, roadmap and references.
- data.js contains the original report data. If figures change, also update the Horizon baseline, calculation assumptions and explanatory text in app.js.
- style.css and the SVG files define the responsive layout and artwork.

## Publishing

This is a static Vercel site with no build or install step. Production tracks main. The GitHub repository is private. The production URL and its Word download are public. Search indexing is discouraged through metadata and response headers, which do not provide access control.

## Scenario model

The Scenario lab in scenarios.js uses 2,800 monthly visits from the brief. All other defaults are examples. Added monthly contribution equals added bookings × win rate × gross profit per job minus incremental spend. Values are held in memory only. The break-even lift is rounded up to the next 0.01 percentage point. Use Print decision brief for a local copy.
