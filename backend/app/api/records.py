from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Record, AnalysisResult
from app.schemas.schemas import RecordSchema
import pandas as pd
import io
from datetime import datetime

router = APIRouter()

@router.get("/", response_model=list[RecordSchema])
def list_records(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    query: str = None
):
    db_query = db.query(Record)
    if query:
        db_query = db_query.filter(Record.filename.contains(query))
    return db_query.offset(skip).limit(limit).all()

@router.get("/{record_id}", response_model=RecordSchema)
def get_record(record_id: int, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="记录不存在")
    return record

@router.delete("/{record_id}")
def delete_record(record_id: int, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="记录不存在")
    db.delete(record)
    db.commit()
    return {"message": "记录已成功删除", "status": "success"}

@router.get("/{record_id}/export")
def export_csv(record_id: int, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="记录不存在")
    
    data = []
    for res in record.results:
        data.append({
            "时间截": res.timestamp,
            "标签": res.label,
            "置信度": res.confidence,
            "类型": res.type,
            "坐标": str(res.box_2d)
        })
    
    df = pd.DataFrame(data)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    
    response = StreamingResponse(
        iter([stream.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=analysis_report_{record_id}.csv"}
    )
    return response
