# Blood Connect+ — review build

This is an **overlay**, not a fresh repository. Apply it over your current Blood Connect+ project root. It replaces React entry files, main React pages, the FastAPI entry point and routers, and adds the ML model/deployment files. It leaves your original Streamlit `app.py`, root `database.py`, `utils/matching.py`, generators, `indian_locations.json`, and credentials untouched. Your existing local PostgreSQL records are not reset.

**Back up your local code before applying this overlay.** Your existing Python and Node environments are not included.

## Local run (Windows PowerShell)

Stop the old Vite and FastAPI processes with Ctrl+C. Open the project root (the directory containing app.py). Download the ZIP to Downloads and run:

```powershell
Expand-Archive -LiteralPath "$HOME\Downloads\Blood-Connect-Review.zip" -DestinationPath . -Force
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements-review.txt
python -m uvicorn backend.main:app --reload
```

The local API reuses your root-level database.py and .env. If your local Python version cannot install a dependency, use a Python 3.12 or 3.13 virtual environment and install the original requirements plus requirements-review.txt.

In a **second terminal**, starting at the project root:

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. Verify http://localhost:8000/api/health/database. Your Vite .env can still contain `VITE_API_URL=http://localhost:8000/api`. If Vite chooses another port, stop the other Vite server and use port 5173.

## Review demonstration

1. Dashboard: real counts and charts from your synthetic PostgreSQL data.
2. Donors: search/filter records, register a fictional person named **Demo Review Donor**, choose state/city, optionally include fictional screening consent and set availability. The directory does not expose medical history or phone numbers. Screening can be omitted.
3. Requests: use requester name **Demo Review Requester** and hospital **Demo Review Hospital**. Create a pending request in the same city and state as the new demo donor. The registration fields require fictitious names starting with `Demo `.
4. Matching: choose the pending request, view demonstration candidates. Create demo notifications; repeated clicks do not duplicate the records. No email, SMS or real notification is sent.
5. Requests: set a demo request to fulfilled/cancelled. This is a manually updated administrative status, not confirmation of donation or treatment.
6. Analytics: monthly, blood-group, location and urgency breakdowns. The Model forecast graph uses real calculations on synthetic request history. Dark, light and system themes work across all pages.
7. Keep Streamlit as a fallback: `streamlit run app.py`.

## Machine learning

- Target: aggregate monthly units requested, including zero-request months within the observed window.
- Features: month index (time trend).
- Model: scikit-learn Ridge regression, alpha=10.
- Data: existing locally generated synthetic requests. The cloud seed has 18 completed months with a deliberately synthetic trend.
- Evaluation: last 2–3 completed months held out chronologically; mean absolute error (MAE) in requested units. A training-mean baseline is evaluated on the same test months.
- Forecast: refit on all completed months and estimate the next three modeled months. The current partial month is excluded from fitting; the first forecast can represent the current month. Negative predictions are clipped at zero.
- Forecasts are demo estimates only; no clinical or inventory decisions should be based on them. A model need not beat the baseline; the UI reports the actual result rather than promising accuracy. A minimum of six complete months is required.

For more ML history on the public hosted demo the seed script generates synthetic data. It does not modify your local data.

## Deployment: single Docker service + separate Neon PostgreSQL demo database

This deployment is intentionally **read-only** to public users and **synthetic-only**. Local testing remains writable. There is no authentication or authorization for real donors in this academic build. A separate empty database is mandatory; do not upload local records, phone numbers, credentials or medical information.

1. Make sure the existing `indian_locations.json` is present at the project root and contains only public location data. Docker copies it into the image. It is not included in this overlay.
2. Inspect Git before committing. Keep .env, frontend/.env, virtual environments, __pycache__, .pyc, node_modules, and dist out of Git. Check `git status` and `git diff --cached --stat`. Rotate previously exposed credentials; deleting .env in a later commit does not remove secrets from history.
3. Commit the changes and push. Ensure Dockerfile, .dockerignore, requirements-review.txt, demo_schema.sql, backend/, frontend/package.json, frontend/package-lock.json, frontend/index.html, frontend/vite.config.js, frontend/src/ and indian_locations.json are committed.
4. Create a **new empty** PostgreSQL project/database on Neon (or your team's authorized free PostgreSQL host) and copy the SSL connection URI. Treat it as secret.
5. Create a new **Web Service** on Render, connect the GitHub repository, choose Docker and the Free instance. Root Directory stays blank (repository root). Dockerfile path: `./Dockerfile`.
6. In the Render service's environment settings, add:
   
   | Key | Value |
   |---|---|
   | DATABASE_URL | Your new synthetic-only Neon PostgreSQL connection URI (secret) |
   | DEMO_SEED | true |
   | PUBLIC_DEMO | true |

7. Set the health check path to `/api/health` if desired. Docker runs the seed first (only new empty DB), then FastAPI. It serves the built React frontend at the same domain and APIs at /api. No separate frontend deployment or external CORS config is needed.
8. Deploy; use the Render public URL once the build succeeds. If the seed refuses the database, create a new empty database instead of deleting existing data.

**Free hosting limitation:** Render Free web services spin down after 15 minutes without traffic and wake on the next request; Neon Free can suspend compute after 5 minutes. A permanent URL is not guaranteed always-warm uptime. Free Render PostgreSQL expires after 30 days, so Neon is preferred for this demo. Open the link before the review and keep the local version ready. Check the provider docs for current plan and account eligibility. Never enter a payment card or enable a paid plan unless authorized.

Official docs:
- https://render.com/docs/free
- https://render.com/docs/docker
- https://neon.com/docs/introduction/plans

## Tests

```powershell
cd frontend
npm run build
cd ..
python -m pip install httpx
python -m unittest discover -s tests -v
```

The authoring workspace passed a Vite production build, six unit/API tests, and SQL integration tests using embedded PostgreSQL (PGlite) and a test cursor adapter. A native PostgreSQL connection and public Docker deployment could not be exercised in this workspace; verify against your local database before the review. Vite reports a non-fatal bundle-size warning. Live data, real notification delivery, role-based authentication, clinical validation, and guaranteed 24/7 hosting remain out of scope.
