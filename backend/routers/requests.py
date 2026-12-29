from fastapi import APIRouter, HTTPException
from backend.db import transaction, query, require_write
from backend.schemas.donor import RequestCreate, StatusUpdate
from backend.routers.locations import validate_location

router = APIRouter(prefix="/api/requests", tags=["Requests"])
FIELDS = '''request_id AS id, requester_name AS "requesterName", blood_group AS "bloodGroup",
    units, hospital_name AS hospital, city, state, urgency, status, created_at AS "createdAt"'''

@router.get("")
def list_requests():
    return query(f"SELECT {FIELDS} FROM blood_requests ORDER BY created_at DESC NULLS LAST, request_id DESC")

@router.post("", status_code=201)
def create_request(data: RequestCreate):
    require_write()
    validate_location(data.state, data.city)
    if not data.requesterName.lower().startswith("demo ") or not data.hospital.lower().startswith("demo "):
        raise HTTPException(400, "Use fictional requester and hospital names beginning with Demo.")
    with transaction() as cur:
        cur.execute(f"""INSERT INTO blood_requests(requester_name,blood_group,units,
            hospital_name,city,state,urgency,status,created_at)
            VALUES (%s,%s,%s,%s,%s,%s,%s,'Pending',NOW()) RETURNING {FIELDS}""",
            (data.requesterName,data.bloodGroup,data.units,data.hospital,data.city,data.state,data.urgency))
        return dict(cur.fetchone())

@router.patch("/{request_id}/status")
def update_status(request_id: int, update: StatusUpdate):
    require_write()
    with transaction() as cur:
        cur.execute(f"UPDATE blood_requests SET status=%s WHERE request_id=%s RETURNING {FIELDS}",
                    (update.status,request_id))
        row = cur.fetchone()
        if not row:
            raise HTTPException(404, "Request not found")
        return dict(row)
