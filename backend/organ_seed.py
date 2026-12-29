import random
from datetime import datetime, timedelta

from backend.db import transaction

ORGANS = [
    "Kidney",
    "Liver",
    "Heart",
    "Lungs",
    "Pancreas",
    "Cornea"
]

LOCATIONS = [
    ("Pune", "Maharashtra"),
    ("Mumbai", "Maharashtra"),
    ("Nashik", "Maharashtra"),
    ("Nagpur", "Maharashtra"),
    ("Sangli", "Maharashtra"),
    ("Kolhapur", "Maharashtra")
]

STATUSES = [
    "Awaiting Review",
    "Under Assessment",
    "Referred to Centre"
]


def initialize_organs(cur):

    cur.execute("SELECT pg_advisory_xact_lock(938413)")

    cur.execute("""
        CREATE TABLE IF NOT EXISTS organ_referrals (
            referral_id SERIAL PRIMARY KEY,
            reference_code VARCHAR(20) UNIQUE NOT NULL,
            organ VARCHAR(30) NOT NULL,
            city VARCHAR(100) NOT NULL,
            state VARCHAR(100) NOT NULL,
            centre_name VARCHAR(150) NOT NULL,
            status VARCHAR(50) NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
    """)

    rng = random.Random(42)

    for i in range(1, 41):

        city, state = rng.choice(LOCATIONS)

        organ = rng.choices(
            ORGANS,
            weights=[35, 25, 10, 10, 5, 15]
        )[0]

        status = rng.choices(
            STATUSES,
            weights=[40, 35, 25]
        )[0]

        created_at = datetime.now() - timedelta(
            days=rng.randint(0, 180)
        )

        cur.execute("""
            INSERT INTO organ_referrals (
                reference_code,
                organ,
                city,
                state,
                centre_name,
                status,
                created_at
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (reference_code) DO NOTHING
        """, (
            f"ORG-{i:03d}",
            organ,
            city,
            state,
            f"Demo Referral Centre - {city}",
            status,
            created_at
        ))


def seed_organs():

    with transaction() as cur:
        initialize_organs(cur)

    print("Synthetic organ referrals initialized successfully.")


if __name__ == "__main__":
    seed_organs()