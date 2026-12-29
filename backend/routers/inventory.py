from fastapi import APIRouter
from backend.db import query

router = APIRouter(
    prefix="/api/inventory",
    tags=["Inventory"]
)


@router.get("")
def get_inventory():

    records = query("""
        SELECT
            inventory_id AS id,
            hospital_name AS hospital,
            city,
            state,
            blood_group AS "bloodGroup",
            units_available AS units,
            minimum_stock AS "minimumStock",
            updated_at AS "updatedAt",

            CASE
                WHEN units_available = 0
                    THEN 'Out of Stock'
                WHEN units_available < minimum_stock
                    THEN 'Low Stock'
                ELSE 'Available'
            END AS status

        FROM blood_inventory
        ORDER BY hospital_name, blood_group
    """)

    summary = query("""
        SELECT
            COALESCE(SUM(units_available), 0)
                AS "totalUnits",

            COUNT(DISTINCT (hospital_name, city, state))
                AS "totalHospitals",

            COUNT(*) FILTER (
                WHERE units_available > 0
                AND units_available < minimum_stock
            ) AS "lowStock",

            COUNT(*) FILTER (
                WHERE units_available = 0
            ) AS "outOfStock"

        FROM blood_inventory
    """)[0]

    by_group = query("""
        SELECT
            blood_group AS "bloodGroup",
            SUM(units_available) AS units
        FROM blood_inventory
        GROUP BY blood_group
        ORDER BY blood_group
    """)

    by_hospital = query("""
        SELECT
            hospital_name AS hospital,
            city,
            state,
            SUM(units_available) AS units
        FROM blood_inventory
        GROUP BY hospital_name, city, state
        ORDER BY units DESC
    """)

    return {
        "summary": summary,
        "records": records,
        "byBloodGroup": by_group,
        "byHospital": by_hospital
    }