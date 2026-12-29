from fastapi import APIRouter
from backend.db import query
from backend.routers.dashboard import get_monthly_demand, get_blood_group_demand

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("")
def analytics():
    return {
        "monthlyDemand": get_monthly_demand(),
        "bloodGroupDemand": get_blood_group_demand(),
        "byLocation": query("""SELECT COALESCE(city,'Unknown')||', '||COALESCE(state,'Unknown') AS location,
            COUNT(*) AS requests, SUM(units) AS units FROM blood_requests GROUP BY 1 ORDER BY 2 DESC,1 LIMIT 12"""),
        "byUrgency": query("""SELECT COALESCE(urgency,'Unknown') AS urgency,COUNT(*) AS requests
            FROM blood_requests GROUP BY 1 ORDER BY 2 DESC,1""")
    }

@router.get("/forecast")
def forecast():
    from backend.forecast import forecast_months
    # Exclude the ongoing month; begin at first observed month, capped at 36 months.
    rows = query("""WITH bounds AS (
      SELECT greatest(date_trunc('month', min(created_at)),
         date_trunc('month', CURRENT_DATE)-interval '36 months') AS start,
         date_trunc('month', CURRENT_DATE)-interval '1 month' AS finish
      FROM blood_requests WHERE created_at < date_trunc('month',CURRENT_DATE)
      HAVING COUNT(*) > 0
      ), months AS (
        SELECT generate_series(start,finish,interval '1 month') AS month FROM bounds
      ), actual AS (
        SELECT date_trunc('month',created_at) AS month,SUM(units) AS units
        FROM blood_requests GROUP BY 1
      )
      SELECT m.month::date AS month,COALESCE(a.units,0) AS units
      FROM months m LEFT JOIN actual a USING(month) ORDER BY m.month""")
    return forecast_months(rows)
