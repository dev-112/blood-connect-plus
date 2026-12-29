
# Blood Connect+

Blood Connect+ is a full-stack academic prototype for blood and organ donation coordination, developed as part of the Engineering Design and Innovation (EDI) course at VIT Pune.

## Features

- Dedicated donor, hospital and administrator portals
- Donor registration and blood request management
- Blood group compatibility and location-based matching
- Blood inventory monitoring and shortage detection
- Interactive geographical visualization
- Blood demand analytics and machine learning forecasting
- Organ donation awareness and simulated referral management
- Distance-based transplant centre discovery
- In-app alerts and notifications
- Interactive dashboards and drill-down analytics
- Responsive interface with light and dark themes

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | FastAPI, Python |
| Database | PostgreSQL |
| Machine Learning | Scikit-learn, Ridge Regression |
| Visualization | Recharts |
| Geographical Mapping | Leaflet, OpenStreetMap |
| Icons | Lucide React |
| Containerization | Docker |
| Version Control | Git, GitHub |

## Architecture

React Frontend → FastAPI REST API → PostgreSQL Database

The backend processes database queries, matching logic, statistical analysis, demand forecasting and simulated notifications.

## Local Installation

### Backend

```bash
python -m venv venv
```

Activate the virtual environment and install dependencies:

```bash
pip install -r requirements-review.txt
```

Configure PostgreSQL credentials in a local `.env` file.

Start the backend:

```bash
python -m uvicorn backend.main:app --reload
```

### Frontend

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173.

Refer to REVIEW_SETUP.md for additional database and deployment instructions.

## Project Evolution

The original Streamlit implementation is preserved in the `legacy-streamlit` branch.

The main branch contains the updated React and FastAPI implementation.

## Future Scope

- Secure authentication and role-based access control
- Email, SMS and push notification integration
- Persistent notification management
- Verified healthcare institution integration
- Advanced demand forecasting
- Mobile application support

## Disclaimer

Blood Connect+ is an academic prototype using synthetic data. Hospitals, transplant centres and referral records are fictional.

The application is not intended for clinical decision-making, emergency response, actual donor recruitment or organ allocation. Blood compatibility matching is a simplified educational demonstration.
