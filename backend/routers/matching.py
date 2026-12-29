from fastapi import APIRouter, HTTPException
from backend.db import transaction, query, require_write

router = APIRouter(prefix="/api/matching", tags=["Matching"])

# Demonstration of simplified ABO/Rh red-cell matching. Never clinical clearance.
COMPATIBILITY = {
    "A+": ["A+", "A-", "O+", "O-"], "A-": ["A-", "O-"],
    "B+": ["B+", "B-", "O+", "O-"], "B-": ["B-", "O-"],
    "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    "AB-": ["A-", "B-", "AB-", "O-"], "O+": ["O+", "O-"], "O-": ["O-"]
}

@router.get("/{request_id}")
def find_matches(request_id: int):
    with transaction() as cur:
        cur.execute("""SELECT request_id AS id, blood_group AS "bloodGroup", city, state, status
            FROM blood_requests WHERE request_id=%s""", (request_id,))
        row = cur.fetchone()
        if not row:
            raise HTTPException(404, "Request not found")
        request = dict(row)
        if request["status"] != "Pending":
            raise HTTPException(400, "Choose a pending request.")
        groups = COMPATIBILITY.get(request["bloodGroup"], [])
        if not groups or not request["city"] or not request["state"]:
            return {"request": request, "compatibleGroups": groups, "donors": []}
        cur.execute("""SELECT donor_id AS id, name, blood_group AS "bloodGroup", city, state, available
            FROM donors WHERE blood_group=ANY(%s)
            AND lower(trim(city))=lower(trim(%s))
            AND lower(trim(state))=lower(trim(%s))
            AND available IS TRUE
            ORDER BY (blood_group=%s) DESC, donor_id""",
            (groups,request["city"],request["state"],request["bloodGroup"]))
        return {"request": request, "compatibleGroups": groups, "donors": [dict(r) for r in cur.fetchall()]}


@router.get("/{request_id}/notifications")
def list_notifications(request_id: int):
    return query("""SELECT notification_id AS id, donor_id AS "donorId", message, created_at AS "createdAt"
        FROM notifications WHERE request_id=%s ORDER BY notification_id DESC""", (request_id,))

@router.post("/{request_id}/notifications", status_code=201)
def simulate_notifications(request_id: int):
    require_write()
    with transaction() as cur:
        # Lock this request so repeated runs cannot create duplicate demo notifications.
        cur.execute("""SELECT blood_group,city,state,status FROM blood_requests
                       WHERE request_id=%s FOR UPDATE""",(request_id,))
        r=cur.fetchone()
        if not r:
            raise HTTPException(404,"Request not found")
        if r["status"]!="Pending":
            raise HTTPException(400,"Choose a pending request.")
        groups=COMPATIBILITY.get(r["blood_group"],[])
        if not groups or not r["city"] or not r["state"]:
            return {"created":0}
        message=f"DEMO ONLY: Potential match for synthetic blood request #{request_id}. No message was sent."
        cur.execute("""INSERT INTO notifications(donor_id,request_id,message,is_read,created_at)
            SELECT d.donor_id,%s,%s,FALSE,NOW() FROM donors d
            WHERE d.available IS TRUE AND d.blood_group=ANY(%s)
              AND lower(trim(d.city))=lower(trim(%s)) AND lower(trim(d.state))=lower(trim(%s))
              AND NOT EXISTS(SELECT 1 FROM notifications n WHERE n.request_id=%s AND n.donor_id=d.donor_id)
            RETURNING notification_id""",
            (request_id,message,groups,r["city"],r["state"],request_id))
        return {"created":len(cur.fetchall())}
