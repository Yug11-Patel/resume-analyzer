import json
import re
from typing import Dict, Any, List, Optional
from openai import OpenAI
from backend.config import settings

# Common technical keywords to extract in Demo/Mock Mode
SKILLS_DATABASE = [
    "Python", "JavaScript", "TypeScript", "React", "Vue", "Angular", "Node.js", "Express", 
    "Django", "Flask", "FastAPI", "HTML5", "CSS3", "SQL", "PostgreSQL", "MySQL", "MongoDB", 
    "Redis", "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Git", "CI/CD", "Machine Learning", 
    "Data Science", "NLP", "REST API", "GraphQL", "PyTorch", "TensorFlow", "Scikit-Learn", 
    "Java", "C++", "C#", "Go", "Rust", "Swift", "Kotlin", "Pandas", "NumPy", "Linux", 
    "Jenkins", "Terraform", "Agile", "Scrum", "Figma", "Sass", "WebSockets"
]

def analyze_resume_vs_jd(
    resume_text: str, 
    job_description: str, 
    job_title: str = "Selected Job Role",
    user_api_key: Optional[str] = None
) -> Dict[str, Any]:
    """
    Compares resume text against the job description using OpenAI API if available.
    Falls back to a high-fidelity local keyword matching analyzer in Demo Mode.
    """
    # Determine which API Key to use (User inputted key from UI takes precedence, then environment variable)
    active_key = user_api_key or settings.OPENAI_API_KEY
    
    if active_key and active_key.strip():
        try:
            return run_openai_analysis(resume_text, job_description, job_title, active_key)
        except Exception as e:
            # Fall back to high-fidelity mock if API fails (e.g. quota limits, bad key)
            mock_result = run_mock_analysis(resume_text, job_description, job_title)
            mock_result["summary"] = f"⚠️ [OpenAI API call failed: {str(e)}]. Running in simulated Demo Mode instead.\n\n" + mock_result["summary"]
            return mock_result
    else:
        return run_mock_analysis(resume_text, job_description, job_title)


def run_openai_analysis(
    resume_text: str, 
    job_description: str, 
    job_title: str,
    api_key: str
) -> Dict[str, Any]:
    """
    Queries OpenAI to perform deep structured matching.
    """
    client = OpenAI(api_key=api_key)
    
    system_prompt = (
        "You are an expert technical recruiter and ATS (Applicant Tracking System) parser. "
        "Your task is to analyze the provided Resume and Job Description (JD), and evaluate their compatibility. "
        "You must return a strictly formatted JSON response containing skill matches, score, and clear improvement actions.\n\n"
        "Your output must be a valid JSON object with the following structure:\n"
        "{\n"
        '  "match_score": 75,\n'
        '  "matched_skills": ["Python", "FastAPI", "Git"],\n'
        '  "missing_skills": ["Docker", "PostgreSQL"],\n'
        '  "improvement_suggestions": {\n'
        '    "summary": "Your overall impression of the resume compatibility...",\n'
        '    "bullets": [\n'
        '      {\n'
        '        "original": "Built some backend APIs for a university project.",\n'
        '        "improved": "Engineered high-performance RESTful APIs using FastAPI, integrating PostgreSQL to store 10K+ records, reducing average response latency by 35%.",\n'
        '        "rationale": "Incorporates missing skills (FastAPI, PostgreSQL), uses active verbs, and injects hypothetical metrics to demonstrate scale."\n'
        '      }\n'
        '    ],\n'
        '    "skills_to_acquire": ["Docker containerization", "Database migrations with Alembic"],\n'
        '    "education_certification": ["AWS Certified Cloud Practitioner", "Docker Deep Dive on Udemy"]\n'
        '  }\n'
        "}\n\n"
        "Do not include any Markdown formatting like ```json or pre-text. Return only raw JSON string."
    )

    user_content = (
        f"JOB TITLE: {job_title}\n\n"
        f"--- JOB DESCRIPTION ---\n{job_description}\n\n"
        f"--- CANDIDATE RESUME ---\n{resume_text}\n"
    )

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content}
        ],
        temperature=0.2,
        response_format={"type": "json_object"}
    )
    
    # Parse JSON output safely
    raw_response = response.choices[0].message.content
    analysis_data = json.loads(raw_response)
    
    # Ensure correct schema keys are present
    if "match_score" not in analysis_data:
        analysis_data["match_score"] = 50
    if "matched_skills" not in analysis_data:
        analysis_data["matched_skills"] = []
    if "missing_skills" not in analysis_data:
        analysis_data["missing_skills"] = []
    if "improvement_suggestions" not in analysis_data:
        analysis_data["improvement_suggestions"] = {
            "summary": "Analysis completed.",
            "bullets": [],
            "skills_to_acquire": [],
            "education_certification": []
        }
        
    return analysis_data


def run_mock_analysis(resume_text: str, job_description: str, job_title: str) -> Dict[str, Any]:
    """
    Fidelity Mock NLP analyzer. Parses matching words, computes Jaccard-style scores,
    and returns rich custom suggestions tailored to the found missing skills.
    """
    # Normalize texts for case-insensitive searching
    resume_lower = resume_text.lower()
    jd_lower = job_description.lower()
    
    # Find active keywords in both
    jd_skills = []
    resume_skills = []
    
    for skill in SKILLS_DATABASE:
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        if re.search(pattern, jd_lower):
            jd_skills.append(skill)
        if re.search(pattern, resume_lower):
            resume_skills.append(skill)
            
    # Calculate sets
    matched_skills = [s for s in jd_skills if s in resume_skills]
    missing_skills = [s for s in jd_skills if s not in resume_skills]
    extra_skills = [s for s in resume_skills if s not in jd_skills]
    
    # If no keywords matched, seed default ones for demonstration
    if not jd_skills:
        jd_skills = ["Python", "REST API", "Git", "SQL"]
        matched_skills = ["Python", "Git"]
        missing_skills = ["REST API", "SQL"]
        
    # Jaccard index scoring with baseline + variance
    base_score = len(matched_skills) / max(len(jd_skills), 1) * 100
    # Add minor baseline to keep it encouraging
    match_score = int(min(max(base_score, 45.0), 96.0))
    
    # Custom feedback building based on missing skills
    bullets = []
    skills_to_acquire = []
    education = []
    
    # Make recommendations dynamic based on what's missing
    if "Docker" in missing_skills:
        bullets.append({
            "original": "Worked on backend microservices and deployed local builds.",
            "improved": "Containerized backend services utilizing Docker, writing custom multi-stage Dockerfiles that reduced image sizes by 40% and streamlined developer setups.",
            "rationale": "Introduces Docker containerization, highlighting build optimization and development workflow standardizations."
        })
        skills_to_acquire.append("Docker containerization (multi-stage builds, networking)")
        education.append("Docker Mastery course on Udemy / Coursera")
        
    if "FastAPI" in missing_skills or "Flask" in missing_skills or "REST API" in missing_skills:
        bullets.append({
            "original": "Wrote Python code to gather and store user details.",
            "improved": "Developed asynchronous RESTful APIs using FastAPI with SQLAlchemy, implementing automatic Pydantic validation that slashed data-entry bugs by 60%.",
            "rationale": "Integrates missing FastAPI and REST API keywords, focusing on validation security and modern python async methodologies."
        })
        skills_to_acquire.append("Asynchronous backend development in Python (FastAPI/Uvicorn)")
        education.append("FastAPI Complete Developer Bootcamp on Udemy")

    if "PostgreSQL" in missing_skills or "SQL" in missing_skills:
        bullets.append({
            "original": "Created database tables to keep track of user logins.",
            "improved": "Designed relational database schema in PostgreSQL, writing complex SQL queries and index optimizations that improved slow dashboard loads by 2.5x.",
            "rationale": "Highlights database design, PostgreSQL optimization, and provides hard speed metrics."
        })
        skills_to_acquire.append("Database Indexing & Query Optimizations in PostgreSQL")
        education.append("Relational Database Design with SQL & PostgreSQL (EdX/Coursera)")

    if "CI/CD" in missing_skills or "Jenkins" in missing_skills:
        bullets.append({
            "original": "Tested code and pushed it to GitHub for the team to see.",
            "improved": "Automated regression testing by establishing an robust CI/CD pipeline using GitHub Actions, triggering linting and pytest suites that cut release deployment cycles in half.",
            "rationale": "Elevates simple git pushing to complete automated continuous integration pipelines, demonstrating solid engineering practices."
        })
        skills_to_acquire.append("CI/CD pipeline automation (GitHub Actions, GitLab CI)")
        education.append("DevOps Foundations: Continuous Integration and Delivery (LinkedIn Learning)")

    if "React" in missing_skills or "JavaScript" in missing_skills:
        bullets.append({
            "original": "Made the frontend pages and connected them to the API.",
            "improved": "Architected component-driven frontend using React, using state managers (Redux/Context API) to achieve seamless client-side caching and dynamic renders.",
            "rationale": "Shows modern React architectural principles, state management practices, and API integration efficiency."
        })
        skills_to_acquire.append("React Hooks, state management context, and clean modular component design")
        education.append("React - The Complete Guide (Maximilian Schwarzmüller)")

    # Fallback/Default bullet suggestions if we didn't match specific ones
    if not bullets:
        bullets.append({
            "original": "Collaborated with team members to resolve bugs in the codebase.",
            "improved": "Led cross-functional troubleshooting sessions, introducing modern Git flow branch strategies and comprehensive pull request peer reviews that reduced production errors by 22%.",
            "rationale": "Highlights team leadership, clear project management practices, and standardized branching rules."
        })
        bullets.append({
            "original": "Learned and implemented new languages on the fly for the project.",
            "improved": "Rapidly adopted new technologies, building clean, self-documented utility scripts that automated daily developer chores and boosted sprint delivery metrics.",
            "rationale": "Reframes quick learning as active developer productivity optimizations and process gains."
        })
        
    if not skills_to_acquire:
        skills_to_acquire = ["Software Design Patterns", "Advanced Unit Testing (pytest/jest)"]
    if not education:
        education = ["Clean Code: A Handbook of Agile Software Craftsmanship by Robert C. Martin"]

    # Assemble summary
    summary = (
        f"Your resume matches the target role of **{job_title}** at a **{match_score}% compatibility level**.\n\n"
        f"**Strong Points**: You demonstrate solid experience in {', '.join(matched_skills[:4]) if matched_skills else 'core programming languages'}.\n"
        f"**Key Growth Opportunities**: To stand out for competitive internships, you should bridge the gap in missing skills: **{', '.join(missing_skills[:3]) if missing_skills else 'infrastructure automation'}**. "
        "Adding metrics and focusing on scale in your experience bullet points will significantly elevate your profile."
    )

    return {
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "improvement_suggestions": {
            "summary": summary,
            "bullets": bullets,
            "skills_to_acquire": skills_to_acquire,
            "education_certification": education
        }
    }
