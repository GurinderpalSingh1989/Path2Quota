# Path2Quota Dashboard

A lightweight browser-based tool for sales managers to evaluate **path-to-quota** by AE using metrics typically available in **HubSpot** and **Gong**.

## What it does

- Models 7 AEs by default.
- Combines per-rep:
  - Monthly quota
  - Closed won MTD
  - Commit pipeline
  - Best-case pipeline
  - Gong discovery call count
  - Demo-to-close conversion
- Produces:
  - Team likely + stretch forecast
  - Likely attainment
  - Number of reps at risk
  - Rep-level coaching recommendations

## Run locally

```bash
npm start
```

Open `http://localhost:4173` (or `/dashboard`, both routes are supported).

If you prefer Python static hosting, this still works too:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## How to use with HubSpot + Gong data

1. Pull current month numbers from HubSpot (won, commit, best-case, quota).
2. Pull call/discovery and conversion indicators from Gong.
3. Paste those values into each rep row.
4. Update days left + team context and click **Recalculate**.
5. Use the generated rep guidance to plan weekly 1:1 coaching actions.

## Next improvements

- CSV import from HubSpot export.
- Auto-sync from HubSpot/Gong APIs.
- Save historical snapshots and trend attainment by week.
- Add stage-level slippage risk model.
