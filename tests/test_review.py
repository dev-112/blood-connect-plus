from datetime import date
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from backend.main import app
from backend.forecast import forecast_months, add_months
from backend.schemas.donor import DonorCreate
from pydantic import ValidationError

class ForecastTest(unittest.TestCase):
    def test_forecast_and_holdout(self):
        rows=[{"month":add_months(date(2024,1,1),i),"units":10+2*i} for i in range(12)]
        result=forecast_months(rows)
        self.assertTrue(result["available"])
        self.assertEqual(len(result["predictions"]),3)
        self.assertEqual(result["predictions"][0]["month"],"2025-01-01")
        self.assertEqual(len(result["validation"]),3)
        self.assertLessEqual(result["mae"],result["baselineMae"])
    def test_insufficient_data(self):
        self.assertFalse(forecast_months([])["available"])
    def test_schema(self):
        with self.assertRaises(ValidationError):
            DonorCreate(name="Demo donor",age=12,bloodGroup="invalid",state="S",city="C")
    def test_health(self):
        with TestClient(app) as client:
            self.assertEqual(client.get("/api/health").status_code,200)
    def test_public_writes_forbidden(self):
        body={"name":"Demo Donor","age":25,"bloodGroup":"O+","state":"Maharashtra","city":"Pune"}
        with patch.dict("os.environ",{"PUBLIC_DEMO":"true"}):
            with TestClient(app) as client:
                self.assertEqual(client.post("/api/donors",json=body).status_code,403)
                self.assertEqual(client.patch("/api/donors/1/availability",json={"available":True}).status_code,403)
                self.assertEqual(client.patch("/api/requests/1/status",json={"status":"Fulfilled"}).status_code,403)
    def test_api_routes_exist(self):
        paths = app.openapi()["paths"]
        for path in ("/api/donors","/api/requests","/api/matching/{request_id}","/api/analytics/forecast"):
            self.assertIn(path,paths)

if __name__=="__main__": unittest.main()
