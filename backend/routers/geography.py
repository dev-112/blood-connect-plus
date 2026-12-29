from fastapi import APIRouter, Query
from backend.db import query
from typing import Literal

router = APIRouter(
    prefix="/api/geography",
    tags=["Geography"]
)

BloodGroup = Literal[
    "All", "A+", "A-", "B+", "B-",
    "AB+", "AB-", "O+", "O-"
]


@router.get("")
def geography(blood_group: BloodGroup = Query("All")):

    return query("""
        WITH donor_stats AS (
            SELECT city, state,
                COUNT(*) AS donors,
                COUNT(*) FILTER (
                    WHERE available = TRUE
                ) AS available
            FROM donors
            WHERE (%s = 'All' OR blood_group = %s)
            GROUP BY city, state
        ),

        request_stats AS (
            SELECT city, state,
                COUNT(*) AS requests,
                COUNT(*) FILTER (
                    WHERE status = 'Pending'
                ) AS pending,
                COALESCE(SUM(units) FILTER (
                    WHERE status = 'Pending'
                ), 0) AS demand
            FROM blood_requests
            WHERE (%s = 'All' OR blood_group = %s)
            GROUP BY city, state
        ),

        inventory_stats AS (
            SELECT city, state,
                SUM(units_available) AS stock,
                COUNT(*) FILTER (
                    WHERE units_available = 0
                ) AS shortages,
                COUNT(*) FILTER (
                    WHERE units_available > 0
                    AND units_available < minimum_stock
                ) AS low_stock
            FROM blood_inventory
            WHERE (%s = 'All' OR blood_group = %s)
            GROUP BY city, state
        ),

        locations AS (
            SELECT city, state FROM donor_stats
            UNION
            SELECT city, state FROM request_stats
            UNION
            SELECT city, state FROM inventory_stats
        )

        SELECT
            l.city,
            l.state,
            COALESCE(d.donors, 0) AS donors,
            COALESCE(d.available, 0) AS available,
            COALESCE(r.requests, 0) AS requests,
            COALESCE(r.pending, 0) AS pending,
            COALESCE(r.demand, 0) AS demand,
            COALESCE(i.stock, 0) AS stock,
            COALESCE(i.shortages, 0) AS shortages,
            COALESCE(i.low_stock, 0) AS "lowStock",
            (i.city IS NOT NULL) AS "hasInventory"

        FROM locations l

        LEFT JOIN donor_stats d USING (city, state)
        LEFT JOIN request_stats r USING (city, state)
        LEFT JOIN inventory_stats i USING (city, state)

        WHERE l.city IS NOT NULL
        AND l.state IS NOT NULL

        ORDER BY l.state, l.city

    """, (blood_group,) * 6)