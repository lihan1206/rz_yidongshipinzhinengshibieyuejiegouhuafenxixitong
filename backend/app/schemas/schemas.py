from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional, Any

class AnalysisResultBase(BaseModel):
    timestamp: float
    label: str
    confidence: float
    box_2d: List[float]
    type: str

class AnalysisResultCreate(AnalysisResultBase):
    pass

class AnalysisResultSchema(AnalysisResultBase):
    id: int
    record_id: int

    class Config:
        from_attributes = True

class RecordBase(BaseModel):
    filename: str
    duration: Optional[float] = None
    status: str = "completed"

class RecordCreate(RecordBase):
    pass

class RecordSchema(RecordBase):
    id: int
    created_at: datetime
    results: List[AnalysisResultSchema] = []

    class Config:
        from_attributes = True

class ModelUpdateQuery(BaseModel):
    version: str
    download_url: str
