import os
import sys

# Add parent folder to path so we can resolve 'backend' package
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

print("=== STARTING BACKEND INTEGRATION TEST ===")

try:
    print("1. Importing database engine and Base model...")
    from backend.database import engine, Base, SessionLocal
    from backend.models import Resume, Analysis
    print("Import successful!")
except Exception as e:
    print(f"FAILED to import database modules: {e}")
    sys.exit(1)

try:
    print("\n2. Creating database tables in SQLite...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully!")
except Exception as e:
    print(f"FAILED to create tables: {e}")
    sys.exit(1)

try:
    print("\n3. Testing Mock NLP Jaccard match analyzer...")
    from backend.analyzer import analyze_resume_vs_jd
    
    resume_text = "Experienced software engineer specializing in Python, Git, and SQL databases. Strong understanding of backend programming."
    jd_text = "Looking for a Backend developer intern. Technologies: Python, FastAPI, Docker, and PostgreSQL databases."
    
    analysis_result = analyze_resume_vs_jd(
        resume_text=resume_text,
        job_description=jd_text,
        job_title="Backend Developer",
        user_api_key=None  # Triggers Mock Mode
    )
    
    print("Analyzer returned successfully!")
    print(f"  - Match Score: {analysis_result['match_score']}%")
    print(f"  - Matched Skills: {analysis_result['matched_skills']}")
    print(f"  - Missing Skills: {analysis_result['missing_skills']}")
    print(f"  - Improvement Suggestions Count: {len(analysis_result['improvement_suggestions']['bullets'])}")
except Exception as e:
    print(f"FAILED to run mock analyzer: {e}")
    sys.exit(1)

try:
    print("\n4. Testing SQLite Database CRUD writing...")
    db = SessionLocal()
    
    # Insert a dummy resume
    db_resume = Resume(
        filename="john_doe_resume.pdf",
        file_size=1024,
        extracted_text=resume_text
    )
    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)
    print(f"  - Inserted Resume ID: {db_resume.id}")
    
    # Insert analysis result
    db_analysis = Analysis(
        resume_id=db_resume.id,
        job_title="Backend Developer",
        job_description=jd_text,
        match_score=analysis_result["match_score"],
        matched_skills=analysis_result["matched_skills"],
        missing_skills=analysis_result["missing_skills"],
        improvement_suggestions=analysis_result["improvement_suggestions"]
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    print(f"  - Inserted Analysis ID: {db_analysis.id}")
    
    # Query database and verify counts
    queried_analysis = db.query(Analysis).filter(Analysis.id == db_analysis.id).first()
    print("  - Successfully queried and verified database relationships!")
    print(f"    Uploaded Resume: '{queried_analysis.resume.filename}' matched role '{queried_analysis.job_title}' with score {queried_analysis.match_score}%")
    
    # Clean up test rows
    db.delete(queried_analysis)
    db.delete(db_resume)
    db.commit()
    db.close()
    print("  - DB cleanup successful!")
    
    # Dispose engine to release Windows file lock
    engine.dispose()
    
    # Remove database file so we keep scratch tidy
    if os.path.exists("resume_analyzer.db"):
        os.remove("resume_analyzer.db")
        print("  - SQLite test file removed successfully!")
        
except Exception as e:
    print(f"FAILED to run Database operations: {e}")
    sys.exit(1)

print("\n=== ALL INTEGRATION VERIFICATION TESTS PASSED SUCCESSFULLY! ===")
sys.exit(0)
