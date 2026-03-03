from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from app.db.database import engine, Base, get_db
from app.models.models import Record, AnalysisResult, SystemConfig, ModelVersion
from app.api import analysis, records
import time

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Mobile Video Intelligence System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Seed initial data if empty
@app.on_event("startup")
def seed_data():
    db = next(get_db())
    if db.query(Record).count() == 0:
        # Create a demo record
        demo_record = Record(
            filename="demo_video_2026.mp4",
            file_path="/data/demo_video_2026.mp4",
            duration=45.5,
            status="completed"
        )
        db.add(demo_record)
        db.commit()
        db.refresh(demo_record)

        # Add some analysis results
        results = [
            AnalysisResult(record_id=demo_record.id, timestamp=1.2, label="人", confidence=0.98, box_2d=[100, 200, 50, 150], type="object"),
            AnalysisResult(record_id=demo_record.id, timestamp=2.5, label="轿车", confidence=0.92, box_2d=[400, 300, 200, 100], type="object"),
            AnalysisResult(record_id=demo_record.id, timestamp=5.8, label="摔倒告警", confidence=0.85, box_2d=[150, 250, 80, 80], type="behavior"),
            AnalysisResult(record_id=demo_record.id, timestamp=10.1, label="张三", confidence=0.99, box_2d=[200, 150, 40, 40], type="face"),
            AnalysisResult(record_id=demo_record.id, timestamp=15.3, label="粤B-12345", confidence=0.95, box_2d=[300, 400, 100, 30], type="ocr"),
        ]
        db.add_all(results)
        
        # Add system config
        db.add(SystemConfig(key="model_sensitivity", value="0.75"))
        db.add(ModelVersion(version="v1.2.0", filename="mobile_v2_quant.tflite", active=True))
        
        db.commit()

app.include_router(analysis.router, prefix="/api/analysis", tags=["analysis"])
app.include_router(records.router, prefix="/api/records", tags=["records"])

@app.get("/")
def read_root():
    return {"status": "ok", "message": "移动视频智能识别系统 API 已建立"}
