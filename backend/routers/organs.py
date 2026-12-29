from fastapi import APIRouter
from backend.db import query

router = APIRouter(
    prefix="/api/organs",
    tags=["Organ Referrals"]
)


@router.get("")
def get_organ_referrals():

    records = query("""
        SELECT
            referral_id AS id,
            reference_code AS reference,
            organ,
            city,
            state,
            centre_name AS centre,
            status,
            created_at AS "createdAt"
        FROM organ_referrals
        ORDER BY created_at DESC
    """)

    summary = query("""
        SELECT
            COUNT(*) AS total,

            COUNT(*) FILTER (
                WHERE status = 'Awaiting Review'
            ) AS awaiting,

            COUNT(*) FILTER (
                WHERE status = 'Under Assessment'
            ) AS assessment,

            COUNT(*) FILTER (
                WHERE status = 'Referred to Centre'
            ) AS referred

        FROM organ_referrals
    """)[0]

    by_organ = query("""
        SELECT
            organ,
            COUNT(*) AS referrals
        FROM organ_referrals
        GROUP BY organ
        ORDER BY referrals DESC
    """)

    by_status = query("""
        SELECT
            status,
            COUNT(*) AS referrals
        FROM organ_referrals
        GROUP BY status
        ORDER BY status
    """)

    return {
        "summary": summary,
        "records": records,
        "byOrgan": by_organ,
        "byStatus": by_status
    }