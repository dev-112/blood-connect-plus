# Blood Connect+

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![Python](https://img.shields.io/badge/Python-Machine%20Learning-3776AB?logo=python&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Deployment-2496ED?logo=docker&logoColor=white)
![Status](https://img.shields.io/badge/Status-Academic%20Prototype-success)

## Overview

Blood Connect+ is a full-stack blood donation coordination,
demand analysis and organ donation referral platform developed
as part of the Engineering Design and Innovation (EDI) course
at Vishwakarma Institute of Technology, Pune.

The project explores how centralized databases, intelligent
matching, geographical visualization and machine learning can
improve coordination between blood donors, recipients,
hospitals and healthcare administrators.

The platform combines donor management, blood request tracking,
inventory monitoring, demand forecasting and organ referral
coordination within a unified, role-based interface.

## Live Demo

[![Launch Blood Connect+](https://img.shields.io/badge/Launch-Blood%20Connect%2B-BE123C?style=for-the-badge)](https://blood-connect-plus.onrender.com/)

**Website:** https://blood-connect-plus.onrender.com/

The application is deployed on Render, with a cloud-hosted
PostgreSQL database provided by Neon.

The public deployment uses synthetic data and supports
interactive registration simulations without modifying
persistent database records.

> The initial loading time may be longer due to Render's
> free-tier cold start.

## Problem Statement

Blood donation coordination often faces challenges such as:

- Difficulty identifying potentially compatible donors.
- Limited visibility into blood availability.
- Fragmented communication between healthcare institutions.
- Inefficient management of urgent blood requests.
- Lack of predictive insights into future blood demand.
- Limited awareness of organ donation referral pathways.

Blood Connect+ explores a centralized digital approach to
addressing these challenges through data-driven coordination
and decision-support tools.

## Objectives

- Develop a centralized donor and blood request management system.
- Implement blood group and location-based donor matching.
- Visualize blood demand and inventory availability.
- Explore machine learning for blood demand forecasting.
- Demonstrate notification and shortage alert workflows.
- Provide organ donation awareness and simulated referral coordination.
- Develop a scalable and accessible full-stack web application.

## Key Features

### 1. Donor Management

- Donor registration workflow.
- Blood group classification.
- State and city selection.
- Donor availability management.
- Searchable and filterable donor directory.
- Optional fictional health screening.

The screening questionnaire includes:

- Diabetes
- Hypertension
- Heart conditions
- Current medication
- Recent illness
- Recent surgery

Screening information is optional and does not determine
medical eligibility.

### 2. Blood Request Management

- Blood request registration.
- Required blood group and number of units.
- Hospital and geographical information.
- Urgency classification:
  - Normal
  - Urgent
  - Critical
- Request status tracking.
- Search and filtering.
- Direct navigation to potential donor matches.

### 3. Intelligent Donor Matching

The matching system identifies potential donor records using:

- ABO and Rh blood group compatibility.
- Geographical location.
- Donor availability.

The compatibility logic demonstrates simplified red blood cell
compatibility rules.

Matching results are illustrative and do not replace laboratory
testing, crossmatching or professional medical assessment.

### 4. Blood Inventory Management

- Hospital-wise blood inventory.
- Blood group-wise stock monitoring.
- Minimum stock thresholds.
- Low-stock identification.
- Out-of-stock alerts.
- Inventory distribution visualization.
- Searchable inventory records.

### 5. Geographical Visualization

An interactive map provides a geographical representation of:

- Registered donor distribution.
- Available donor distribution.
- Blood request distribution.
- Pending blood demand.
- Hospital blood inventory.
- Inventory shortages.

The map supports blood group and geographical filtering.

Locations represent simulated records and approximate
city-centre coordinates rather than actual donor locations.

### 6. Demand Analytics

The analytics dashboard provides insights into:

- Blood group-wise demand.
- City-wise and geographical demand.
- Urgency-wise request distribution.
- Monthly demand trends.
- Historical blood request patterns.
- Requested blood units.

Interactive charts and filters allow users to explore
the underlying synthetic records.

### 7. Machine Learning-Based Demand Forecasting

Blood Connect+ incorporates a regression-based forecasting
module to explore future blood demand estimation.

The forecasting workflow includes:

1. Retrieval of historical blood request data.
2. Monthly aggregation of requested blood units.
3. Preparation of chronological training and testing data.
4. Training a Ridge Regression model.
5. Evaluation using Mean Absolute Error (MAE).
6. Comparison against a baseline forecast.
7. Generation of a three-month demand forecast.

The model demonstrates the potential application of machine
learning in blood inventory planning and resource management.

Forecasts are generated from synthetic historical data and
are not validated for real-world healthcare planning.

### 8. Organ Donation and Referral Coordination

The organ donation module provides:

- Organ donation awareness.
- Information about donation and referral workflows.
- Simulated organ referral records.
- Organ-wise referral distribution.
- Referral status monitoring.
- Interactive referral analytics.

The module covers:

- Kidney
- Liver
- Heart
- Lungs
- Pancreas
- Cornea

The system demonstrates referral coordination rather than
clinical organ matching or organ allocation.

### 9. Transplant Centre Discovery

The transplant centre discovery module demonstrates how
geographical information and institutional capabilities
can support referral coordination.

Features include:

- Fictional transplant centre directory.
- Organ-specific capability filtering.
- City and state-based discovery.
- Distance-based centre sorting.
- Simulated referral-to-centre associations.

The Haversine formula is used to calculate approximate
straight-line distances between city-centre coordinates.

All transplant centres and their capabilities are synthetic.

### 10. Notifications and Alerts

The notification module demonstrates:

- Potential donor matching notifications.
- Critical blood request alerts.
- Low blood inventory alerts.
- Out-of-stock notifications.
- Pending organ referral alerts.
- Read and unread notification states.
- Navigation to relevant system records.

Notifications are displayed within the application.
Real SMS, email and push notification delivery are not
currently implemented.

### 11. Interactive User Interface

- Responsive web application.
- Role-specific portals.
- Light, dark and system appearance modes.
- Interactive dashboards.
- Clickable statistics and chart drilldowns.
- Searchable and filterable data tables.
- Registration dialogs and confirmation screens.
- Consistent navigation across modules.

## User Portals

Blood Connect+ provides three demonstration portals.

### Donor Portal

- Donor overview.
- Demo donor profile.
- Donor registration simulation.
- Optional fictional health screening.
- Availability controls.
- Example matching notifications.
- Organ donation awareness.
- Transplant centre discovery.

### Hospital Portal

- Hospital overview.
- Blood request registration.
- Blood request management.
- Potential donor matching.
- Blood inventory monitoring.
- Geographical visualization.
- Organ referral coordination.
- System notifications.

### Administrator Portal

- Centralized system dashboard.
- Donor management.
- Blood request management.
- Donor matching.
- Blood inventory monitoring.
- Geographical analysis.
- Organ referral management.
- Demand analytics.
- Machine learning forecasting.
- System notifications.

Portal selection demonstrates different user workflows.
It is not an authentication or authorization mechanism.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Frontend build tool | Vite |
| Routing | React Router |
| Backend | FastAPI |
| Programming languages | Python, JavaScript |
| Database | PostgreSQL |
| Database connectivity | Psycopg2 |
| Data validation | Pydantic |
| Machine learning | Scikit-learn |
| Numerical computation | NumPy |
| Data visualization | Recharts |
| Geographical visualization | Leaflet, React Leaflet |
| Map tiles | OpenStreetMap |
| Icons | Lucide React |
| Styling | CSS |
| Containerization | Docker |
| Application hosting | Render |
| Cloud database | Neon |
| Version control | Git |
| Repository hosting | GitHub |

## System Architecture

```mermaid
flowchart TD
    U[Users] --> F[React Frontend]

    F --> D[Donor Portal]
    F --> H[Hospital Portal]
    F --> A[Administrator Portal]

    D --> API[FastAPI REST API]
    H --> API
    A --> API

    API --> DB[(PostgreSQL Database)]

    API --> M[Donor Matching Engine]
    API --> ML[Demand Forecasting Model]
    API --> I[Inventory Monitoring]
    API --> G[Geographical Analysis]
    API --> O[Organ Referral Coordination]
    API --> N[Notification System]

    M --> DB
    ML --> DB
    I --> DB
    G --> DB
    O --> DB
    N --> DB
```

The application follows a modular client-server architecture.

The React frontend communicates with the FastAPI backend
through REST API endpoints. The backend manages database
operations, matching logic, analytics, forecasting and
other application services.

PostgreSQL acts as the centralized data storage layer.

## Database Design

The database includes the following major tables:

| Table | Purpose |
|---|---|
| donors | Synthetic donor records |
| donor_health_screening | Optional fictional screening information |
| blood_requests | Blood request records |
| blood_inventory | Hospital-wise blood inventory |
| organ_referrals | Simulated organ referral records |
| transplant_centres | Fictional transplant centre directory |
| transplant_capabilities | Organ-specific centre capabilities |

The relational database structure supports centralized
record management, filtering, aggregation and analysis.

## Synthetic Dataset

Blood Connect+ uses reproducible synthetic datasets for
development, testing and demonstration.

The initial cloud deployment contains:

| Dataset | Records |
|---|---:|
| Donors | 150 |
| Blood requests | 292 |
| Blood inventory records | 48 |
| Organ referrals | 40 |
| Transplant centres | 30 |

The generated datasets include variations in:

- Blood groups.
- Geographical locations.
- Donor availability.
- Request urgency.
- Request status.
- Requested blood units.
- Historical request dates.
- Inventory availability.
- Organ referral categories.
- Transplant centre capabilities.

Synthetic data generation enables demonstration of
application functionality without collecting or exposing
real patient or donor information.

## Project Structure

```text
blood-connect-plus/
│
├── backend/
│   ├── main.py
│   ├── db.py
│   ├── seed_demo.py
│   ├── inventory_seed.py
│   ├── organ_seed.py
│   ├── transplant_seed.py
│   ├── referral_link.py
│   ├── routers/
│   └── schemas/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── data/
│   │   └── App.jsx
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── tests/
├── database.py
├── demo_schema.sql
├── indian_locations.json
├── requirements-review.txt
├── Dockerfile
├── REVIEW_SETUP.md
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Python 3.12 or a compatible version.
- Node.js and npm.
- PostgreSQL.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/dev-112/blood-connect-plus.git
cd blood-connect-plus
```

### 2. Create a Python Virtual Environment

```bash
python -m venv venv
```

Activate the virtual environment.

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Linux/macOS:

```bash
source venv/bin/activate
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements-review.txt
```

### 4. Configure the Database

Create a PostgreSQL database dedicated to synthetic
development and testing.

Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://USERNAME:PASSWORD@localhost:5432/DATABASE_NAME
DEMO_SEED=true
PUBLIC_DEMO=true
```

Replace the placeholders with your local database credentials.

Never commit the `.env` file or database credentials
to version control.

### 5. Initialize Synthetic Data

```bash
python -m backend.seed_demo
```

Use a dedicated synthetic database when running the seeder.

### 6. Start the Backend

```bash
python -m uvicorn backend.main:app --reload
```

Backend:

```text
http://localhost:8000
```

Interactive API documentation:

```text
http://localhost:8000/docs
```

### 7. Start the Frontend

Open a separate terminal:

```bash
cd frontend
npm ci
npm run dev
```

Frontend:

```text
http://localhost:5173
```

For additional setup information, refer to
[REVIEW_SETUP.md](REVIEW_SETUP.md).

## API Documentation

FastAPI provides automatically generated interactive
API documentation through Swagger UI.

Major API modules include:

| Endpoint | Functionality |
|---|---|
| `/api/health` | Application health status |
| `/api/health/database` | Database connectivity |
| `/api/donors` | Donor records |
| `/api/requests` | Blood request records |
| `/api/inventory` | Blood inventory |
| `/api/geography` | Geographical analysis |
| `/api/analytics` | Demand analytics |
| `/api/analytics/forecast` | Demand forecasting |
| `/api/organs` | Organ referral records |
| `/api/transplants/centres` | Transplant centre directory |
| `/api/transplants/discover` | Transplant centre discovery |
| `/api/notifications` | System alerts |

The complete API schema is available at `/docs`.

## Deployment

Blood Connect+ is deployed using Docker on Render,
with PostgreSQL hosted on Neon.

```mermaid
flowchart LR
    G[GitHub Repository] --> R[Render Deployment]
    R --> B[Docker Build]
    B --> F[React Production Build]
    B --> A[FastAPI Application]
    A --> F
    A --> N[(Neon PostgreSQL)]
    U[Web Browser] --> A
```

The Docker deployment builds the React frontend and
packages it together with the FastAPI backend.

FastAPI serves both the production frontend and the API,
allowing the application to operate through a single
deployment URL.

The public deployment uses read-only database access at
the application level. Registration workflows are
simulated without creating persistent records.

## Project Evolution

Blood Connect+ was initially developed as a Python and
Streamlit-based prototype.

The initial version focused on:

- Donor registration.
- Blood request registration.
- PostgreSQL integration.
- Blood group compatibility.
- Basic demand visualization.

The project subsequently evolved into a modular full-stack
application incorporating:

- React frontend.
- FastAPI backend.
- Role-specific portals.
- Advanced interactive dashboards.
- Blood inventory monitoring.
- Geographical visualization.
- Machine learning forecasting.
- Organ referral coordination.
- Transplant centre discovery.
- Cloud deployment.

The original Streamlit implementation is preserved in the
[`legacy-streamlit`](https://github.com/dev-112/blood-connect-plus/tree/legacy-streamlit)
branch.

## Current Limitations

- All application datasets are synthetic.
- Public registration workflows are simulations.
- User portals do not implement production authentication.
- Blood compatibility matching is simplified.
- Medical eligibility is not determined by the application.
- Forecasting models have not been validated using real
  healthcare datasets.
- Geographical distances are approximate straight-line distances.
- Transplant centres and capabilities are fictional.
- Notifications do not use external messaging services.
- The platform does not perform clinical organ allocation.

## Future Scope

- Secure authentication and role-based access control.
- Verified institutional and blood bank integration.
- Privacy-preserving handling of authorized healthcare data.
- Real-time inventory synchronization.
- Email, SMS and push notification integration.
- Advanced geographical and route-based analysis.
- Improved forecasting models using validated historical data.
- Seasonal and regional demand analysis.
- Progressive Web App (PWA) support.
- Multilingual accessibility.
- Integration with authorized organ donation networks.
- Comprehensive security, privacy and clinical validation.

## Academic Disclaimer

Blood Connect+ is an academic engineering prototype developed
for educational and research demonstration purposes.

The platform uses synthetic data and does not facilitate
actual blood or organ donation, clinical decision-making,
emergency response or medical eligibility assessment.

The application must not be used as a substitute for
authorized blood banks, hospitals, transplant authorities
or qualified healthcare professionals.

Do not enter real personal or medical information into
the demonstration platform.

## Academic Information

**Project:** Blood Connect+

**Course:** Engineering Design and Innovation (EDI)

**Programme:** B.Tech Computer Engineering

**Institution:** Vishwakarma Institute of Technology, Pune

**Academic Year:** 2026–27

## Repository

https://github.com/dev-112/blood-connect-plus

## Live Application

https://blood-connect-plus.onrender.com/

---

**Blood Connect+ — Connecting Data, Technology and Healthcare.**