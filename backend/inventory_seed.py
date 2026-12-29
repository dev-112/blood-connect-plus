import random

from backend.db import transaction

GROUPS = [
    "A+", "A-", "B+", "B-",
    "AB+", "AB-", "O+", "O-"
]

HOSPITALS = [
    ("Demo Hospital 01", "Pune", "Maharashtra"),
    ("Demo Hospital 02", "Mumbai", "Maharashtra"),
    ("Demo Hospital 03", "Nashik", "Maharashtra"),
    ("Demo Hospital 04", "Nagpur", "Maharashtra"),
    ("Demo Hospital 05", "Sangli", "Maharashtra"),
    ("Demo Hospital 06", "Kolhapur", "Maharashtra")
]


def initialize_inventory(cur):
    cur.execute("SELECT pg_advisory_xact_lock(938412)")

    cur.execute("""
        CREATE TABLE IF NOT EXISTS blood_inventory (
            inventory_id SERIAL PRIMARY KEY,
            hospital_name VARCHAR(150) NOT NULL,
            city VARCHAR(100) NOT NULL,
            state VARCHAR(100) NOT NULL,
            blood_group VARCHAR(3) NOT NULL,
            units_available INTEGER NOT NULL
                CHECK (units_available >= 0),
            minimum_stock INTEGER NOT NULL DEFAULT 5
                CHECK (minimum_stock >= 0),
            updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

            UNIQUE (
                hospital_name,
                city,
                state,
                blood_group
            )
        )
    """)

    rng = random.Random(42)

    for hospital, city, state in HOSPITALS:
        for group in GROUPS:

            units = rng.randint(0, 35)

            cur.execute("""
                INSERT INTO blood_inventory (
                    hospital_name,
                    city,
                    state,
                    blood_group,
                    units_available,
                    minimum_stock
                )
                VALUES (%s, %s, %s, %s, %s, %s)
                ON CONFLICT (
                    hospital_name,
                    city,
                    state,
                    blood_group
                )
                DO NOTHING
            """, (
                hospital,
                city,
                state,
                group,
                units,
                5
            ))


def seed_inventory():
    with transaction() as cur:
        initialize_inventory(cur)

    print("Synthetic inventory initialized successfully.")


if __name__ == "__main__":
    seed_inventory()