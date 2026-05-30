# ResuMatch AI 🚀

ResuMatch AI is an advanced, high-fidelity AI-powered Resume Analyzer web application. It is designed to parse PDF resumes, perform natural language processing (NLP) and skill compatibility analysis against target job descriptions, and deliver high-impact, recruiter-optimized bullet point suggestions.

Built specifically to showcase **modern API design, database integrity, file handling, and premium web styling**, this project is an exceptional portfolio addition for internship applications.

---

## 🌟 Primary Features
- 📄 **PDF Text Extraction**: Fast, memory-buffered parsing of multi-page resumes utilizing Python's `pypdf`.
- 🧠 **Dual AI Matching Engine**:
  - **OpenAI Mode**: Deep compatibility matches, dynamic skill classification, and tailored rewrites leveraging `gpt-4o-mini` with structured JSON responses.
  - **Demo/Mock Mode**: Fully operational, Jaccard-style matching fallback that evaluates skill intersections and provides rich dynamic feedback based on the exact missing stacks identified (no API Key required!).
- 🎯 **ATS Resume Bullet Optimizers**: A gorgeous side-by-side comparison rewriter that converts weak descriptions (e.g., *"helped write code"*) into metric-driven, action-oriented bullet points (e.g., *"Engineered backend REST APIs using FastAPI, slashing response delays by 35%"*).
- 💾 **Relational Session Tracking**: All reviews are persisted locally (SQLite/PostgreSQL) with a sleek slide-out history panel allowing recruiters or job seekers to reload and compare past reports.
- 🎨 **Luxury Glassmorphism Dashboard**: Fully responsive dark-themed SPA crafted in raw HTML5/Vanilla CSS featuring glowing SVG progress rings, micro-interaction states, and scanning loaders.

---

## 📁 Project Architecture
```text
resume-analyzer/
├── backend/
│   ├── main.py              # FastAPI application core & endpoints
│   ├── database.py          # SQLAlchemy ORM and session builder
│   ├── models.py            # SQLite & PostgreSQL database schema tables
│   ├── schemas.py           # Pydantic validation structures
│   ├── extractor.py         # PDF binary stream parsing & cleaner
│   ├── analyzer.py          # OpenAI API connector & mock similarity engine
│   └── config.py            # Settings manager (loads .env safely)
├── frontend/
│   ├── index.html           # Main SPA UI dashboard
│   ├── style.css            # Dark glassmorphic modern styling
│   └── app.js               # Dynamic AJAX client controller
├── .env.example             # Configuration variables blueprint
├── .env                     # Local configuration variables
├── docker-compose.yml       # PostgreSQL database container setup
├── requirements.txt         # Python package dependencies
├── test_backend.py          # Local automated unit test suite
└── README.md                # This manual
```

---

## 🚀 Quick Start: Zero-Config SQLite Run

This application is ready to run immediately using a local, auto-created **SQLite** database. No external database setups or docker commands are required!

### 1. Prerequisite Checks
Make sure you have **Python 3.10+** installed on your system.

### 2. Install Dependencies
Open your shell in the project folder and run:
```bash
pip install -r requirements.txt
```

### 3. Run Automated Tests
Before starting the web server, verify the integrity of the database schema, Pydantic validations, and keyword analyzer:
```bash
python test_backend.py
```
*(You should see a message indicating all integration tests have passed!)*

### 4. Start the Server
Launch the FastAPI uvicorn server:
```bash
python -m uvicorn backend.main:app --reload --port 8000
```

### 5. Access the Web Dashboard
Open your browser and navigate to:
👉 **[http://localhost:8000](http://localhost:8000)**

---

## 🔑 AI Engine Options

You can run ResuMatch AI in two distinct modes:

### A. Demo Mode (Zero-Config)
By default, if you don't enter an API Key, the application runs a highly tuned local Jaccard similarity matcher. It scans the job description and the resume for matches out of a dictionary of over 50 technical stacks (React, Python, Docker, FastAPI, PostgreSQL, etc.), calculates an authentic compatibility score, and serves detailed improvement templates.
- **Great for**: Instant showcase presentations where you don't want to incur API token fees.

### B. Live OpenAI API Mode
To enable live GPT-4o-mini recruiter analysis, simply:
1. Input your OpenAI API Key into the **API Key input** in the top header of the web page.
2. The key is held securely in your browser's session storage and sent directly to the FastAPI server in request headers (never saved on disk or saved by the server).
- **Great for**: High-fidelity, real-world resume reviews with custom-tailored ATS feedback.

---

## 🐳 PostgreSQL Configuration (Docker-Ready)

If you wish to showcase production-grade database integration using **PostgreSQL** instead of SQLite:

1. Spin up the PostgreSQL Docker container:
   ```bash
   docker-compose up -d
   ```
2. Open the [.env](file:///C:/Users/yugmo/.gemini/antigravity/scratch/resume-analyzer/.env) file and uncomment the `DATABASE_URL` variable, pointing it to your PostgreSQL container:
   ```env
   DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5432/resume_analyzer
   ```
3. Restart or run the FastAPI server. SQLAlchemy will automatically connect to your PostgreSQL instance, mount the tables, and persist all resume files and matching metrics!

---

## 🎓 Internship Portfolio Talking Points
When showcasing this project in technical interviews, make sure to highlight:
1. **Asynchronous Frameworks**: How FastAPI uses Python's standard `async/await` syntax to handle incoming PDF multipart file uploads concurrently.
2. **Database Normalization**: The 1-to-many relationship between the `Resume` model (storing the large raw parsed text) and the `Analysis` model (storing various target job match criteria).
3. **Graceful Fallbacks (Mock Analyzer)**: The inclusion of a local keyword matcher that preserves app interactivity when API access is absent.
4. **CSS Refinements**: The usage of pure, raw Vanilla CSS with custom properties (HSL color models, backdrop-filters, custom animators) to achieve a modern premium look without bloated frameworks.
