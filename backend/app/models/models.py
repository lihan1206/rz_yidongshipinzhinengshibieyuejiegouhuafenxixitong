from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

class Record(Base):
    __tablename__ = "records"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    file_path = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    duration = Column(Float, nullable=True)
    status = Column(String, default="completed") # processing, completed, error
    
    results = relationship("AnalysisResult", back_populates="record", cascade="all, delete-orphan")

class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    record_id = Column(Integer, ForeignKey("records.id"))
    timestamp = Column(Float) # position in video
    label = Column(String) # person, car, dog, etc.
    confidence = Column(Float)
    box_2d = Column(JSON) # [x, y, w, h]
    type = Column(String) # object, face, ocr, behavior

    record = relationship("Record", back_populates="results")

class SystemConfig(Base):
    __tablename__ = "system_config"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True)
    value = Column(String)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ModelVersion(Base):
    __tablename__ = "model_versions"

    id = Column(Integer, primary_key=True, index=True)
    version = Column(String, unique=True, index=True)
    filename = Column(String)
    active = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
