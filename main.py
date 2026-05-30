import os
from fastapi import FastAPI, Depends, UploadFile, File, Form, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List, Optional

# Database imports
from backend.database import engine, Base, get_db
import backend.models as models
import backend.schemas as schemas
from backend.extractor import extract_text_from_pdf
from backend.analyzer import analyze_resume_vs_jd

# Create database tables automatically on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ResuMatch AI - API",
    description="Backend API for AI Resume Analyzer (Excellent for internship portfolio)",
    version="1.0.0"
)

# CORS middleware to allow absolute flexibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/analyze", response_model=schemas.AnalysisResponse)
async def analyze_resume(
    resume: UploadFile = File(...),
    job_title: str = Form("Generic Role"),
    job_description: str = Form(...),
    x_openai_key: Optional[str] = Header(None, alias="X-OpenAI-Key"),
    db: Session = Depends(get_db)
):
    """
    Upload a resume PDF, parse text, perform matching against a job description,
    persist metadata and results to SQLite/PostgreSQL, and return detailed matching analysis.
    """
    # 1. Validation
    if not resume.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only PDF resumes are supported."
        )
        
    try:
        # Read file bytes
        file_bytes = await resume.read()
        file_size = len(file_bytes)
        
        # 2. Extract Text
        extracted_text = extract_text_from_pdf(file_bytes)
        
        # 3. Create or find Resume record
        db_resume = models.Resume(
            filename=resume.filename,
            file_size=file_size,
            extracted_text=extracted_text
        )
        db.add(db_resume)
        db.commit()
        db.refresh(db_resume)
        
        # 4. Perform Matching/NLP Analysis
        analysis_data = analyze_resume_vs_jd(
            resume_text=extracted_text,
            job_description=job_description,
            job_title=job_title,
            user_api_key=x_openai_key
        )
        
        # 5. Save Analysis to Database
        db_analysis = models.Analysis(
            resume_id=db_resume.id,
            job_title=job_title,
            job_description=job_description,
            match_score=analysis_data["match_score"],
            matched_skills=analysis_data["matched_skills"],
            missing_skills=analysis_data["missing_skills"],
            improvement_suggestions=analysis_data["improvement_suggestions"]
        )
        db.add(db_analysis)
        db.commit()
        db.refresh(db_analysis)
        
        return db_analysis
        
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(val_err)
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during processing: {str(e)}"
        )

@app.get("/api/history", response_model=List[schemas.HistoryItem])
def get_analysis_history(db: Session = Depends(get_db)):
    """
    Retrieve all historical analysis items for display in the history feed.
    """
    try:
        # Query and join to load resume filenames easily
        results = db.query(models.Analysis).order_by(models.Analysis.analyzed_at.desc()).all()
        
        history_list = []
        for item in results:
            history_list.append(
                schemas.HistoryItem(
                    id=item.id,
                    resume_filename=item.resume.filename,
                    job_title=item.job_title,
                    match_score=item.match_score,
                    analyzed_at=item.analyzed_at
                )
            )
        return history_list
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database query failure: {str(e)}"
        )

@app.get("/api/history/{analysis_id}", response_model=schemas.AnalysisResponse)
def get_analysis_details(analysis_id: int, db: Session = Depends(get_db)):
    """
    Retrieve full details of a specific past resume analysis.
    """
    item = db.query(models.Analysis).filter(models.Analysis.id == analysis_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Analysis report with ID {analysis_id} not found."
        )
    return item

@app.delete("/api/history/{analysis_id}")
def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    """
    Delete a specific resume analysis record.
    """
    item = db.query(models.Analysis).filter(models.Analysis.id == analysis_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Analysis report with ID {analysis_id} not found."
        )
    try:
        db.delete(item)
        db.commit()
        return {"status": "success", "message": f"Successfully deleted analysis report {analysis_id}."}
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete record: {str(e)}"
        )

# Make sure frontend folder exists before mounting
os.makedirs("frontend", exist_ok=True)

# Mount frontend files under root
app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")
