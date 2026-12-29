import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
from functools import lru_cache

router = APIRouter(prefix="/api/locations", tags=["Locations"])
LOCATION_FILE = Path(__file__).resolve().parents[2] / "indian_locations.json"

@lru_cache(maxsize=1)
def state_cities():
    if not LOCATION_FILE.is_file():
        raise HTTPException(503, "Existing indian_locations.json was not found in the project root.")
    with LOCATION_FILE.open(encoding="utf-8") as file:
        rows = json.load(file)
    grouped = {}
    for row in rows:
        if isinstance(row, dict):
            city, state = row["city"], row["state"]
        else:
            city, state = row
        grouped.setdefault(state, set()).add(city)
    return {state: sorted(cities) for state, cities in grouped.items()}

@router.get("/states")
def get_states():
    return sorted(state_cities())

@router.get("/cities")
def get_cities(state: str):
    return state_cities().get(state, [])

def validate_location(state, city):
    if city not in state_cities().get(state, []):
        raise HTTPException(400, "Select a valid state and city.")
