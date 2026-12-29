from typing import Literal
from pydantic import BaseModel, Field, ConfigDict

BloodGroup = Literal["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
Urgency = Literal["Normal", "Urgent", "Critical"]
Status = Literal["Pending", "Fulfilled", "Cancelled"]

class StrictModel(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

class HealthScreening(StrictModel):
    consentToShare: bool = False
    diabetes: bool | None = None
    hypertension: bool | None = None
    heartCondition: bool | None = None
    currentMedication: bool | None = None
    recentIllness: bool | None = None
    recentSurgery: bool | None = None

class DonorCreate(StrictModel):
    name: str = Field(min_length=2, max_length=100)
    age: int = Field(ge=18, le=100)
    bloodGroup: BloodGroup
    state: str = Field(min_length=1, max_length=100)
    city: str = Field(min_length=1, max_length=100)
    available: bool = False
    screening: HealthScreening | None = None

class AvailabilityUpdate(StrictModel):
    available: bool

class RequestCreate(StrictModel):
    requesterName: str = Field(min_length=2, max_length=100)
    bloodGroup: BloodGroup
    units: int = Field(ge=1, le=100)
    hospital: str = Field(min_length=2, max_length=100)
    state: str = Field(min_length=1, max_length=100)
    city: str = Field(min_length=1, max_length=100)
    urgency: Urgency = "Normal"

class StatusUpdate(StrictModel):
    status: Status
