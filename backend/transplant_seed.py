import random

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
    ("Pune", "Maharashtra", 18.5204, 73.8567),
    ("Mumbai", "Maharashtra", 19.0760, 72.8777),
    ("Nashik", "Maharashtra", 19.9975, 73.7898),
    ("Nagpur", "Maharashtra", 21.1458, 79.0882),
    ("Sangli", "Maharashtra", 16.8524, 74.5815),
    ("Kolhapur", "Maharashtra", 16.7050, 74.2433),
    ("Bengaluru", "Karnataka", 12.9716, 77.5946),
    ("Hyderabad", "Telangana", 17.3850, 78.4867),
    ("Ahmedabad", "Gujarat", 23.0225, 72.5714),
    ("Chennai", "Tamil Nadu", 13.0827, 80.2707),
    ("New Delhi", "Delhi", 28.6139, 77.2090),
    ("Kolkata", "West Bengal", 22.5726, 88.3639),
    ("Jaipur", "Rajasthan", 26.9124, 75.7873),
    ("Lucknow", "Uttar Pradesh", 26.8467, 80.9462),
    ("Indore", "Madhya Pradesh", 22.7196, 75.8577)
]


def initialize_transplant_centres(cur):

    cur.execute("SELECT pg_advisory_xact_lock(938414)")

    cur.execute("""
        CREATE TABLE IF NOT EXISTS transplant_centres (
            centre_id SERIAL PRIMARY KEY,
            centre_code VARCHAR(20) UNIQUE NOT NULL,
            centre_name VARCHAR(150) NOT NULL,
            city VARCHAR(100) NOT NULL,
            state VARCHAR(100) NOT NULL,
            latitude DOUBLE PRECISION NOT NULL,
            longitude DOUBLE PRECISION NOT NULL,
            is_synthetic BOOLEAN NOT NULL DEFAULT TRUE,
            created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS transplant_capabilities (
            capability_id SERIAL PRIMARY KEY,

            centre_id INTEGER NOT NULL
                REFERENCES transplant_centres(centre_id)
                ON DELETE CASCADE,

            organ VARCHAR(30) NOT NULL,

            UNIQUE (centre_id, organ)
        )
    """)

    rng = random.Random(42)

    centre_number = 1

    for city, state, latitude, longitude in LOCATIONS:

        for _ in range(2):

            centre_code = f"TC-{centre_number:03d}"

            centre_name = (
                f"Demo Transplant Centre {centre_number:02d}"
            )

            cur.execute("""
                INSERT INTO transplant_centres (
                    centre_code,
                    centre_name,
                    city,
                    state,
                    latitude,
                    longitude,
                    is_synthetic
                )
                VALUES (%s, %s, %s, %s, %s, %s, TRUE)

                ON CONFLICT (centre_code)
                DO UPDATE SET
                    centre_name = EXCLUDED.centre_name

                RETURNING centre_id
            """, (
                centre_code,
                centre_name,
                city,
                state,
                latitude,
                longitude
            ))

            centre_id = cur.fetchone()["centre_id"]

            capabilities = rng.sample(
                ORGANS,
                k=rng.randint(2, 6)
            )

            for organ in capabilities:

                cur.execute("""
                    INSERT INTO transplant_capabilities (
                        centre_id,
                        organ
                    )
                    VALUES (%s, %s)

                    ON CONFLICT (centre_id, organ)
                    DO NOTHING
                """, (
                    centre_id,
                    organ
                ))

            centre_number += 1


def seed_transplant_centres():

    with transaction() as cur:
        initialize_transplant_centres(cur)

    print("Synthetic transplant centres initialized.")
    print("30 fictional centres across 15 cities.")


if __name__ == "__main__":
    seed_transplant_centres()