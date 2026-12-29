"""Initialize a separate empty cloud demo database. Never overwrite existing rows."""
import os
import random
import calendar
from datetime import datetime
from pathlib import Path
from backend.db import transaction
from backend.routers.locations import state_cities
from backend.forecast import add_months
from backend.inventory_seed import initialize_inventory
from backend.organ_seed import initialize_organs
from backend.transplant_seed import initialize_transplant_centres
from backend.referral_link import initialize_referral_links

def seed():
    if not os.getenv("DATABASE_URL") or os.getenv("DEMO_SEED") != "true":
        raise RuntimeError("Set DATABASE_URL to a NEW isolated PostgreSQL database and DEMO_SEED=true.")
    rng = random.Random(42)
    states = state_cities()
    preferred = [("Pune","Maharashtra"),("Mumbai","Maharashtra"),("Nashik","Maharashtra"),
                 ("Nagpur","Maharashtra"),("Bengaluru","Karnataka"),("Ahmedabad","Gujarat"),
                 ("Jaipur","Rajasthan"),("Surat","Gujarat")]
    locations = [(city,state) for city,state in preferred if city in states.get(state,[])]
    if len(locations) < 3:
        locations = [(city,state) for state,cities in states.items() for city in cities[:1]][:8]
    if not locations:
        raise RuntimeError("No locations available")
    schema = (Path(__file__).resolve().parents[1] / "demo_schema.sql").read_text(encoding="utf-8")
    groups=["A+","A-","B+","B-","AB+","AB-","O+","O-"]
    weights=[22,5,18,5,8,3,30,9]
    with transaction() as cur:
        cur.execute(schema)
        cur.execute("SELECT pg_advisory_xact_lock(938411)")
        cur.execute("SELECT (SELECT COUNT(*) FROM donors) AS donors,(SELECT COUNT(*) FROM blood_requests) AS requests")
        counts=cur.fetchone()
        if counts["donors"] or counts["requests"]:
            # Fail closed if pointed at a database that has not been seeded by this script.
            cur.execute("SELECT COUNT(*) AS n FROM donors WHERE name NOT LIKE 'Demo Seed %'")
            if cur.fetchone()["n"]:
                raise RuntimeError("Refusing non-seeded donor data; use a separate empty cloud database.")
            cur.execute("SELECT COUNT(*) AS n FROM blood_requests WHERE requester_name NOT LIKE 'Demo Seed %' OR hospital_name IS NULL OR hospital_name NOT LIKE 'Demo Seed %'")
            if cur.fetchone()["n"]:
                raise RuntimeError("Refusing non-seeded requests; use a separate empty cloud database.")
            if not counts["donors"] or not counts["requests"]:
                raise RuntimeError("Partially populated database. Use a new database.")
            initialize_inventory(cur)
            initialize_organs(cur)
            initialize_transplant_centres(cur)
            initialize_referral_links(cur)
            print("Existing synthetic seed retained.")
            return
        for i in range(150):
            city,state=locations[i%len(locations)]
            cur.execute("""INSERT INTO donors(name,age,blood_group,city,state,available)
               VALUES (%s,%s,%s,%s,%s,%s) RETURNING donor_id""",
                (f"Demo Seed Donor {i+1:03d}",rng.randint(18,60),rng.choices(groups,weights)[0],
                 city,state,rng.random()<.8))
            did=cur.fetchone()["donor_id"]
            if i%3==0:
                answers=[rng.choice([True,False,None]) for _ in range(6)]
                cur.execute("""INSERT INTO donor_health_screening(donor_id,diabetes,hypertension,
                    heart_condition,current_medication,recent_illness,recent_surgery,consent_to_share)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,TRUE)""",(did,*answers))
        this_month=datetime.now().date().replace(day=1)
        i=0
        for month_idx in range(18):
            month=add_months(this_month,month_idx-18)
            volume=12+month_idx//2+rng.randint(-3,4)
            for _ in range(volume):
                i+=1
                city,state=rng.choice(locations)
                when=datetime(month.year,month.month,rng.randint(1,calendar.monthrange(month.year,month.month)[1]),12)
                cur.execute("""INSERT INTO blood_requests(requester_name,blood_group,units,hospital_name,
                  city,state,urgency,status,created_at) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
                   (f"Demo Seed Requester {i:03d}",rng.choices(groups,weights)[0],rng.randint(1,4),
                    "Demo Seed Hospital",city,state,rng.choices(["Normal","Urgent","Critical"],[60,30,10])[0],
                    rng.choices(["Pending","Fulfilled","Cancelled"],[70,25,5])[0],when))
        initialize_inventory(cur)
        initialize_organs(cur)
        initialize_transplant_centres(cur)
        initialize_referral_links(cur)
        print(f"Seeded 150 synthetic donors and {i} synthetic requests.")


if __name__=="__main__":
    seed()
