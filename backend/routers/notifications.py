from fastapi import APIRouter
from backend.db import query

router = APIRouter(
    prefix="/api/notifications",
    tags=["Notifications"]
)


@router.get("")
def get_notifications():

    alerts = query("""
        SELECT
            'request-' || request_id AS id,
            'Critical' AS category,
            'Critical blood request' AS title,

            CONCAT(
                blood_group, ' | ',
                city, ' | ',
                units, ' units required'
            ) AS description,

            'requests' AS page,
            created_at AS "createdAt",
            1 AS priority

        FROM blood_requests

        WHERE urgency = 'Critical'
        AND status = 'Pending'

        UNION ALL

        SELECT
            'inventory-' || inventory_id AS id,

            CASE
                WHEN units_available = 0
                THEN 'Critical'
                ELSE 'Inventory'
            END AS category,

            CASE
                WHEN units_available = 0
                THEN 'Blood inventory shortage'
                ELSE 'Low blood inventory'
            END AS title,

            CONCAT(
                blood_group, ' | ',
                hospital_name, ' | ',
                units_available, ' units remaining'
            ) AS description,

            'inventory' AS page,
            updated_at AS "createdAt",

            CASE
                WHEN units_available = 0 THEN 1
                ELSE 2
            END AS priority

        FROM blood_inventory

        WHERE units_available = 0
        OR units_available < minimum_stock

        UNION ALL

        SELECT
            'referral-' || referral_id AS id,
            'Referral' AS category,
            'Organ referral awaiting review' AS title,

            CONCAT(
                reference_code, ' | ',
                organ, ' | ',
                city
            ) AS description,

            'organs' AS page,
            created_at AS "createdAt",
            3 AS priority

        FROM organ_referrals

        WHERE status = 'Awaiting Review'

        ORDER BY priority, "createdAt" DESC
    """)

    return {
        "summary": {
            "total": len(alerts),

            "critical": sum(
                alert["category"] == "Critical"
                for alert in alerts
            ),

            "inventory": sum(
                alert["page"] == "inventory"
                for alert in alerts
            ),

            "referrals": sum(
                alert["category"] == "Referral"
                for alert in alerts
            )
        },

        "records": alerts,
        "synthetic": True
    }