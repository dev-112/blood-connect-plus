# Blood Connect+ — Interactive dashboard update

This ZIP is an overlay for the uploaded Blood-Connect-Review project.
Extract it into the existing project root, replacing matching source files.
Do not extract it into a second nested project folder. Keep your existing
`.env`, virtual environment, node_modules, and database.

## Apply on Windows (PowerShell)

Stop the running frontend dev server before replacing files. From the
existing Blood-Connect-Review folder, assuming the ZIP is in Downloads:

```powershell
Expand-Archive -LiteralPath "$HOME\Downloads\Blood-Connect-Drilldown.zip" -DestinationPath . -Force
cd frontend
npm run dev
```

The backend can keep running: no Python, SQL, or API changes are required.
If it is stopped, from the project root activate your existing venv and run:

```powershell
.\venv\Scripts\Activate.ps1
python -m uvicorn backend.main:app --reload
```

Do not rerun demo seeding just to install this update.

## Review walkthrough

- Administrator dashboard: select available donors, critical pending requests,
  total requests or units to open the corresponding filtered directory.
- Donors and Blood Requests: use status cards to filter the existing table.
  Clear filters to restore all records. Counts include the complete dataset;
  the request table also displays the sum of units in the filtered rows.
- Analytics: select chart marks or category buttons to show actual matching
  request records. Forecast summary cards open the forecast or validation
  tables, not real records.
- Inventory: select low/out-of-stock cards or an alert row to view matching
  stock records. Select Hospitals to open the facility breakdown. Choose a
  blood group or specific facility to inspect the stock records.
- Geography: select summary cards to change the map layer or show the regional
  table. City popups link to the corresponding filtered directories in the
  current portal (donor directory is admin-only).
- Organ referrals: select a summary card, organ category, or status to filter
  and scroll to the referral table. Donor portal remains educational only.
- Hospital requests: Find matches preserves the hospital portal and selected
  request instead of redirecting to the administrator portal.
- Switch Portal opens the portal-selection area of the landing page.

All records and forecasts remain synthetic demonstrations. Role selection is
not authentication, blood matching is not clinical clearance, and organ
referrals do not perform real-world medical assessment or allocation.

## Verification

Production build passed with the existing dependency lockfile. Vite reported
a non-fatal bundle-size warning. Mock API DOM tests passed for dashboard,
directory, analytics, stock, referral and matching navigation interactions.
Pure filter tests can be rerun from the project root:

```powershell
node --test frontend/tests/drilldown.test.js
```

A live PostgreSQL database and external map tiles were not used for these
checks. Run the review walkthrough locally before presenting.

The update includes a .gitignore to exclude environment files and dependencies.
It does not remove secrets previously committed to Git or rotate credentials.
