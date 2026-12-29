from fastapi import APIRouter, HTTPException
from backend.db import query, transaction, require_write
from backend.schemas.donor import DonorCreate, AvailabilityUpdate
from backend.routers.locations import validate_location

router = APIRouter(prefix="/api/donors", tags=["Donors"])
FIELDS = '''donor_id AS id, name, age, blood_group AS "bloodGroup",
            city, state, available, created_at AS "createdAt"'''

@router.get("")
def get_donors():
    return query(f"SELECT {FIELDS} FROM donors ORDER BY donor_id DESC")

@router.post("", status_code=201)
def create_donor(donor: DonorCreate):
    require_write()
    validate_location(donor.state, donor.city)
    if not donor.name.lower().startswith("demo "):
        raise HTTPException(400, "Use a fictional name beginning with Demo.")
    with transaction() as cur:
        cur.execute(f"""INSERT INTO donors(name, age, blood_group, city, state, available, created_at)
            VALUES (%s,%s,%s,%s,%s,%s,NOW()) RETURNING {FIELDS}""",
            (donor.name, donor.age, donor.bloodGroup, donor.city, donor.state, donor.available))
        new = dict(cur.fetchone())
        s = donor.screening
        if s and s.consentToShare:
            cur.execute("""INSERT INTO donor_health_screening(
                donor_id, diabetes, hypertension, heart_condition, current_medication,
                recent_illness, recent_surgery, consent_to_share, screening_date)
                VALUES (%s,%s,%s,%s,%s,%s,%s,TRUE,NOW())""",
                (new["id"], s.diabetes, s.hypertension, s.heartCondition,
                 s.currentMedication, s.recentIllness, s.recentSurgery))
        return new

@router.patch("/{donor_id}/availability")
def update_availability(donor_id: int, update: AvailabilityUpdate):
    require_write()
    with transaction() as cur:
        cur.execute(f"UPDATE donors SET available=%s WHERE donor_id=%s RETURNING {FIELDS}",
                    (update.available, donor_id))
        row = cur.fetchone()
        if not row:
            raise HTTPException(404, "Donor not found")
        return dict(row)
