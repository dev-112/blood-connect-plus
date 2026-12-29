from math import radians, sin, cos, sqrt, asin
from typing import Literal

from fastapi import APIRouter, HTTPException, Query

from backend.db import query
from backend.transplant_seed import LOCATIONS, ORGANS


router = APIRouter(
    prefix="/api/transplants",
    tags=["Transplant Centres"]
)


Organ = Literal[
    "Kidney",
    "Liver",
    "Heart",
    "Lungs",
    "Pancreas",
    "Cornea"
]


def haversine(lat1, lon1, lat2, lon2):

    radius = 6371

    lat1, lon1, lat2, lon2 = map(
        radians,
        [lat1, lon1, lat2, lon2]
    )

    dlat = lat2 - lat1
    dlon = lon2 - lon1

    a = (
        sin(dlat / 2) ** 2
        + cos(lat1) * cos(lat2)
        * sin(dlon / 2) ** 2
    )

    return radius * 2 * asin(sqrt(min(1, a)))


@router.get("/locations")
def get_locations():

    return [
        {
            "city": city,
            "state": state,
            "latitude": latitude,
            "longitude": longitude
        }
        for city, state, latitude, longitude in LOCATIONS
    ]


@router.get("/centres")
def get_centres():

    return query("""
        SELECT
            c.centre_id AS id,
            c.centre_code AS code,
            c.centre_name AS name,
            c.city,
            c.state,
            c.latitude,
            c.longitude,
            c.is_synthetic AS "isSynthetic",

            ARRAY_AGG(
                t.organ ORDER BY t.organ
            ) AS capabilities

        FROM transplant_centres c

        JOIN transplant_capabilities t
            ON c.centre_id = t.centre_id

        WHERE c.is_synthetic = TRUE

        GROUP BY c.centre_id

        ORDER BY c.centre_code
    """)


@router.get("/discover")
def discover_centres(
    organ: Organ,
    city: str,
    state: str,
    limit: int = Query(30, ge=1, le=100)
):

    location = next(
        (
            item for item in LOCATIONS
            if item[0].casefold() == city.casefold()
            and item[1].casefold() == state.casefold()
        ),
        None
    )

    if location is None:

        raise HTTPException(
            status_code=404,
            detail="Simulated location not found."
        )

    _, _, latitude, longitude = location

    centres = get_centres()

    results = []

    for centre in centres:

        if organ not in centre["capabilities"]:
            continue

        distance = haversine(
            latitude,
            longitude,
            centre["latitude"],
            centre["longitude"]
        )

        results.append({
            **centre,
            "distanceKm": round(distance, 2)
        })

    results.sort(
        key=lambda centre: (
            centre["distanceKm"],
            centre["code"]
        )
    )

    return {
        "organ": organ,
        "origin": {
            "city": city,
            "state": state,
            "latitude": latitude,
            "longitude": longitude
        },
        "totalMatches": len(results),
        "centres": results[:limit],
        "synthetic": True,
        "distanceType": "Straight-line city-centre distance"
    }


@router.get("/summary")
def get_summary():

    centres = get_centres()

    by_organ = [
        {
            "organ": organ,
            "centres": sum(
                organ in centre["capabilities"]
                for centre in centres
            )
        }
        for organ in ORGANS
    ]

    return {
        "totalCentres": len(centres),

        "totalCities": len({
            (centre["city"], centre["state"])
            for centre in centres
        }),

        "totalStates": len({
            centre["state"]
            for centre in centres
        }),

        "totalCapabilities": sum(
            len(centre["capabilities"])
            for centre in centres
        ),

        "byOrgan": by_organ
    }