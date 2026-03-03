from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.schemas import RecordSchema, ModelUpdateQuery
from app.models.models import Record, AnalysisResult, ModelVersion
import random

router = APIRouter()

@router.post("/start-recording")
def start_recording(db: Session = Depends(get_db)):
    # Simulate starting a recording session
    new_record = Record(
        filename=f"recording_{random.randint(1000, 9999)}.mp4",
        status="processing"
    )
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    return new_record

@router.get("/fake-recognition")
def get_fake_recognition():
    # Simulate real-time recognition frame
    labels = ["人", "自行车", "汽车", "红绿灯", "摔倒", "奔跑"]
    types = ["object", "object", "object", "object", "behavior", "behavior"]
    idx = random.randint(0, len(labels)-1)
    
    return {
        "label": labels[idx],
        "type": types[idx],
        "confidence": round(random.uniform(0.7, 0.99), 2),
        "box": [random.randint(0, 500), random.randint(0, 300), random.randint(50, 150), random.randint(50, 150)]
    }

@router.get("/models")
def get_models(db: Session = Depends(get_db)):
    return db.query(ModelVersion).all()

@router.post("/update-model")
def update_model(query: ModelUpdateQuery, db: Session = Depends(get_db)):
    # Simulate model download and hot update
    new_model = ModelVersion(version=query.version, filename=f"model_{query.version}.tflite", active=True)
    # Deactivate others
    db.query(ModelVersion).update({ModelVersion.active: False})
    db.add(new_model)
    db.commit()
    return {"message": f"模型已成功更新至版本 {query.version}", "status": "success"}
