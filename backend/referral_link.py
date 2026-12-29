from backend.db import transaction
from backend.routers.transplants import haversine
from backend.transplant_seed import LOCATIONS


def initialize_referral_links(cur):

    cur.execute("""
        ALTER TABLE organ_referrals
        ADD COLUMN IF NOT EXISTS centre_id INTEGER
        REFERENCES transplant_centres(centre_id)
    """)

    cur.execute("""
        SELECT
            c.centre_id,
            c.centre_name,
            c.city,
            c.state,
            c.latitude,
            c.longitude,
            t.organ

        FROM transplant_centres c

        JOIN transplant_capabilities t
            ON c.centre_id = t.centre_id

        WHERE c.is_synthetic = TRUE
    """)

    centres = cur.fetchall()

    cur.execute("""
        SELECT referral_id, organ, city, state
        FROM organ_referrals
        WHERE centre_id IS NULL
    """)

    referrals = cur.fetchall()

    locations = {
        (city, state): (lat, lon)
        for city, state, lat, lon in LOCATIONS
    }

    linked = 0

    for referral in referrals:

        origin = locations.get(
            (referral["city"], referral["state"])
        )

        if origin is None:
            continue

        compatible = [
            centre for centre in centres
            if centre["organ"] == referral["organ"]
        ]

        if not compatible:
            continue

        nearest = min(
            compatible,
            key=lambda centre: (
                haversine(
                    origin[0],
                    origin[1],
                    centre["latitude"],
                    centre["longitude"]
                ),
                centre["centre_id"]
            )
        )

        cur.execute("""
            UPDATE organ_referrals

            SET centre_id = %s,
                centre_name = %s

            WHERE referral_id = %s
        """, (
            nearest["centre_id"],
            nearest["centre_name"],
            referral["referral_id"]
        ))

        linked += 1

    return linked


if __name__ == "__main__":

    with transaction() as cur:
        linked = initialize_referral_links(cur)

    print(f"{linked} synthetic referrals linked.")