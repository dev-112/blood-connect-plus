from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from backend import db

from backend.routers import (
    dashboard,
    donors,
    locations,
    requests,
    matching,
    analytics,
    inventory,
    geography,
    organs
)

from backend.routers import transplants
from backend.routers import notifications

app = FastAPI(
    title="Blood Connect+ API",
    version="1.0.0",
    description="Academic synthetic-data demonstration only."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type"]
)

for module in (
    dashboard,
    donors,
    locations,
    requests,
    matching,
    analytics,
    inventory,
    geography,
    organs
):
    app.include_router(module.router)
app.include_router(transplants.router)
app.include_router(notifications.router)


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "readOnly": db.public_demo()
    }


@app.get("/api/health/database")
def database_health():

    db.query("SELECT 1")

    return {
        "status": "healthy",
        "database": "connected"
    }


DIST = (
    Path(__file__).resolve().parents[1]
    / "frontend"
    / "dist"
)

if DIST.is_dir():

    if (DIST / "assets").is_dir():

        app.mount(
            "/assets",
            StaticFiles(directory=DIST / "assets"),
            name="assets"
        )

    @app.get("/{path:path}", include_in_schema=False)
    def frontend(path: str):

        if path == "api" or path.startswith("api/"):
            raise HTTPException(
                404,
                "API endpoint not found"
            )

        candidate = (DIST / path).resolve()

        if (
            candidate.is_relative_to(DIST.resolve())
            and candidate.is_file()
        ):
            return FileResponse(candidate)

        return FileResponse(DIST / "index.html")

else:

    @app.get("/")
    def root():
        return {
            "message": "Blood Connect+ API is running"
        }