from fastapi import APIRouter
from backend.db import query
router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])
GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"]

@router.get("/stats")
def get_stats():
    return query("""SELECT
      (SELECT COUNT(*) FROM donors) AS "totalDonors",
      (SELECT COUNT(*) FROM donors WHERE available IS TRUE) AS "availableDonors",
      COUNT(*) FILTER (WHERE status='Pending') AS "activeRequests",
      COUNT(*) FILTER (WHERE status='Pending' AND urgency='Critical') AS "criticalRequests",
      COUNT(*) AS "totalRequests", COALESCE(SUM(units),0) AS "unitsRequested"
      FROM blood_requests""")[0]

@router.get("/monthly-demand")
def get_monthly_demand():
    return query("""WITH months AS (
      SELECT generate_series(date_trunc('month', CURRENT_DATE) - interval '11 months',
        date_trunc('month', CURRENT_DATE), interval '1 month') AS month
      ), historical AS (
        SELECT date_trunc('month',created_at) AS month, COUNT(*) AS requests,
        SUM(units) AS units FROM blood_requests GROUP BY 1
      )
      SELECT to_char(m.month,'Mon YYYY') AS month,
        COALESCE(h.requests,0) AS requests, COALESCE(h.units,0) AS units
      FROM months m LEFT JOIN historical h USING(month) ORDER BY m.month""")

@router.get("/blood-group-demand")
def get_blood_group_demand():
    return query("""SELECT bg AS "group", COUNT(br.request_id) AS requests
      FROM unnest(%s::text[]) WITH ORDINALITY AS g(bg,ord)
      LEFT JOIN blood_requests br ON br.blood_group=g.bg
      GROUP BY g.bg,g.ord ORDER BY g.ord""", (GROUPS,))

@router.get("/recent-requests")
def get_recent_requests():
    return query("""SELECT request_id AS id,blood_group AS "bloodGroup",hospital_name AS hospital,
      city,state,units,urgency,status FROM blood_requests
      ORDER BY created_at DESC NULLS LAST,request_id DESC LIMIT 5""")
