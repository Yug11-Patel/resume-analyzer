/* ----------------------------------------------------
   ResuMatch AI - Modern SPA JavaScript Controller
   ---------------------------------------------------- */

// 1. Role Templates Data
const ROLE_TEMPLATES = {
    fullstack: {
        title: "Fullstack Engineer",
        jd: "We are seeking a Fullstack Engineer Intern. You will build and scale web applications, maintaining both clean API architectures and responsive, fast frontends.\n\nRequirements:\n- Strong knowledge of Python and JavaScript/TypeScript.\n- Backend development experience using FastAPI or Flask.\n- Core frontend expertise in React, CSS3, and modern HTML5.\n- Familarity with databases like PostgreSQL or MySQL.\n- Version control using Git, and docker containerization is a major plus."
    },
    backend: {
        title: "Backend Developer",
        jd: "Join our core infrastructure team as a Backend Developer Intern. You will design, build, and optimize high-throughput REST APIs and manage data stores.\n\nRequirements:\n- Proficient in Python, Go, or Java.\n- Hands-on experience developing REST APIs using FastAPI, Django, or Node.js.\n- Strong database knowledge, including PostgreSQL, query optimization, and SQL.\n- Experience deploying services inside Docker containers.\n- Understanding of CI/CD automation pipelines (GitHub Actions/Jenkins) and Linux."
    },
    frontend: {
        title: "Frontend Developer",
        jd: "We are looking for a Frontend Developer Intern passionate about creating gorgeous, highly-interactive, and performant user interfaces.\n\nRequirements:\n- Expert level in JavaScript (ES6+), HTML5, and Sass/CSS3.\n- Rich experience with modern frameworks, specifically React or Vue.\n- Strong understanding of responsive layouts, CSS Grid, and state management (Redux/Context API).\n- Eye for typography, Figmas, micro-interactions, and visual polishing.\n- Basic knowledge of REST API integrations and Git version control."
    },
    ai: {
        title: "AI / NLP Engineer Intern",
        jd: "We are seeking an AI / NLP Engineer Intern to help integrate LLMs and natural language processing layers into our primary application workflows.\n\nRequirements:\n- Deep understanding of NLP algorithms, tokenizers, and text embeddings.\n- Core programming proficiency in Python, including libraries like Pandas and NumPy.\n- Hands-on experience with deep learning frameworks (PyTorch or TensorFlow) and Scikit-Learn.\n- Knowledge of OpenAI API integrations and prompt engineering architectures.\n- Familiarity with SQL/PostgreSQL databases."
    },
    data: {
        title: "Data Scientist",
        jd: "Our analytics team is looking for a Data Scientist Intern to extract actionable insights, create visualizations, and train predictive models.\n\nRequirements:\n- Strong Python scripting skills, focusing on numerical libraries: Pandas, NumPy, and Scipy.\n- Proficient in writing complex SQL queries and extracting data from PostgreSQL or BigQuery.\n- Solid experience in Machine Learning model development (Scikit-Learn, regression, random forests).\n- Exceptional data visualization capabilities (Matplotlib, Seaborn, or Tableau).\n- Familiarity with Git workflows."
    }
};

// 2. Global State Variables
let selectedFile = null;
let activeTab = 'tab-skills';

// 3. Elements Selection
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const fileBadgeContainer = document.getElementById('file-badge-container');
const jobTitleInput = document.getElementById('job-title');
const jdTextarea = document.getElementById('job-description');
const templateTags = document.querySelectorAll('.template-tag');
const apiKeyInput = document.getElementById('api-key-input');
const toggleKeyVisibility = document.getElementById('toggle-key-visibility');
const btnSubmit = document.getElementById('btn-submit');

const placeholderContainer = document.getElementById('placeholder-container');
const resultsPanel = document.getElementById('results-panel');
const scoreRing = document.getElementById('score-ring');
const scoreText = document.getElementById('score-text');
const reportTitle = document.getElementById('report-title');
const reportDate = document.getElementById('report-date');
const reportFilename = document.getElementById('report-filename');
const analysisSummary = document.getElementById('analysis-summary');

const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

const matchedSkillsWrapper = document.getElementById('matched-skills-wrapper');
const missingSkillsWrapper = document.getElementById('missing-skills-wrapper');
const bulletSuggestionsContainer = document.getElementById('bullet-suggestions-container');
const syllabusConceptsWrapper = document.getElementById('syllabus-concepts-wrapper');
const syllabusCoursesWrapper = document.getElementById('syllabus-courses-wrapper');

const btnOpenHistory = document.getElementById('btn-open-history');
const btnCloseHistory = document.getElementById('btn-close-history');
const historyDrawer = document.getElementById('history-drawer');
const historyBackdrop = document.getElementById('history-backdrop');
const historyFeedContainer = document.getElementById('history-feed-container');

const loadingOverlay = document.getElementById('loading-overlay');
const loadingMessage = document.getElementById('loading-message');
const loadingSub = document.getElementById('loading-sub');
const toastContainer = document.getElementById('toast-container');

// 4. Initial Setup & Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Load pre-configured default template (Fullstack)
    loadTemplate('fullstack');
    
    // Check if user has cached OpenAI key in session storage
    const cachedKey = sessionStorage.getItem('resu_match_api_key');
    if (cachedKey) {
        apiKeyInput.value = cachedKey;
    }
    
    // Set up templates tags events
    templateTags.forEach(tag => {
        tag.addEventListener('click', () => {
            templateTags.forEach(t => t.classList.remove('active'));
            tag.classList.add('active');
            loadTemplate(tag.dataset.role);
        });
    });

    // Setup tabs
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const targetContent = document.getElementById(btn.dataset.tab);
            targetContent.classList.add('active');
        });
    });

    // Drag and Drop File Listeners
    dropZone.addEventListener('click', () => fileInput.click());
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelection(e.target.files[0]);
        }
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    ['dragleave', 'dragend'].forEach(type => {
        dropZone.addEventListener(type, () => {
            dropZone.classList.remove('dragover');
        });
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            handleFileSelection(e.dataTransfer.files[0]);
        }
    });

    // OpenAI Key secure storing and toggle
    apiKeyInput.addEventListener('input', () => {
        sessionStorage.setItem('resu_match_api_key', apiKeyInput.value.trim());
    });

    toggleKeyVisibility.addEventListener('click', () => {
        const isPassword = apiKeyInput.type === 'password';
        apiKeyInput.type = isPassword ? 'text' : 'password';
        toggleKeyVisibility.innerHTML = isPassword 
            ? `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`
            : `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    });

    // Form submit analyze triggers
    document.getElementById('analyzer-form').addEventListener('submit', triggerAnalysis);

    // History drawer controls
    btnOpenHistory.addEventListener('click', openHistoryPanel);
    btnCloseHistory.addEventListener('click', closeHistoryPanel);
    historyBackdrop.addEventListener('click', closeHistoryPanel);
    
    // Fetch background history count quietly on load
    loadHistoryData();
});

// 5. Load Template Helper
function loadTemplate(roleKey) {
    const data = ROLE_TEMPLATES[roleKey];
    if (data) {
        jobTitleInput.value = data.title;
        jdTextarea.value = data.jd;
    }
}

// 6. Handle File Badge UI
function handleFileSelection(file) {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
        showToast("Error: Only PDF documents are supported for resume scanning.", "error");
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB Limit
        showToast("Error: Upload exceeds file limits. Please upload a PDF under 5MB.", "error");
        return;
    }

    selectedFile = file;
    
    // Render file badge inside dropzone
    fileBadgeContainer.innerHTML = `
        <div class="file-selected-badge" onclick="event.stopPropagation();">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            <span>${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)</span>
            <span style="cursor:pointer; margin-left:8px; font-weight:bold; color:var(--color-danger)" onclick="clearFileSelection(event)">&times;</span>
        </div>
    `;
    
    showToast(`PDF loaded successfully: ${file.name}`, "success");
}

function clearFileSelection(e) {
    if (e) e.stopPropagation();
    selectedFile = null;
    fileInput.value = "";
    fileBadgeContainer.innerHTML = "";
}

// 7. Loading message cycler
let messageInterval = null;
const LOADING_STEPS = [
    { main: "Reading PDF Document...", sub: "Extracting plain text using PyPDF stream filters..." },
    { main: "Cleaning Text...", sub: "Formatting spacings, stripping control markers..." },
    { main: "Evaluating Skill Compatibility...", sub: "Mapping resume keywords to job requirements..." },
    { main: "Calculating Score Ratios...", sub: "Evaluating core competence metrics..." },
    { main: "Drafting Resume Enhancements...", sub: "Converting weak phrases into impact-metric statements..." },
    { main: "Building Up-skilling Syllabus...", sub: "Fetching suggested courses and certifications..." }
];

function startLoaderAnimations() {
    loadingOverlay.style.display = "flex";
    let step = 0;
    
    const updateLoaderText = () => {
        loadingMessage.textContent = LOADING_STEPS[step].main;
        loadingSub.textContent = LOADING_STEPS[step].sub;
        step = (step + 1) % LOADING_STEPS.length;
    };
    
    updateLoaderText();
    messageInterval = setInterval(updateLoaderText, 2000);
}

function stopLoaderAnimations() {
    clearInterval(messageInterval);
    loadingOverlay.style.display = "none";
}

// 8. Trigger Analysis API
async function triggerAnalysis(e) {
    if (e) e.preventDefault();

    if (!selectedFile) {
        showToast("Validation Error: Please drag & drop or upload a PDF resume first.", "error");
        return;
    }

    if (!jdTextarea.value.trim()) {
        showToast("Validation Error: Please enter or load a Job Description requirements panel.", "error");
        return;
    }

    // Prepare FormData
    const formData = new FormData();
    formData.append("resume", selectedFile);
    formData.append("job_title", jobTitleInput.value.trim());
    formData.append("job_description", jdTextarea.value.trim());

    // Check optional user OpenAI Key
    const headers = {};
    const apiKey = apiKeyInput.value.trim();
    if (apiKey) {
        headers["X-OpenAI-Key"] = apiKey;
    }

    startLoaderAnimations();

    try {
        const response = await fetch("/api/analyze", {
            method: "POST",
            headers: headers,
            body: formData
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.detail || "API process returned a failure state.");
        }

        const data = await response.json();
        showToast("Resume analysis evaluation completed successfully!", "success");
        
        // Render Dashboard Results
        renderAnalysisReport(data);
        // Refresh past logs feed quietly
        loadHistoryData();
        
    } catch (err) {
        showToast(`Execution Error: ${err.message}`, "error");
    } finally {
        stopLoaderAnimations();
    }
}

// 9. Render API Report Data into Dashboard DOM
function renderAnalysisReport(report) {
    // Hide placeholder, show panels
    placeholderContainer.style.display = "none";
    resultsPanel.style.display = "block";

    // Scroll smoothly to results card
    document.getElementById('results-card').scrollIntoView({ behavior: 'smooth' });

    // Set Text Details
    reportTitle.textContent = report.job_title || "Selected Role";
    
    // Format timestamp nicely
    const dateObj = new Date(report.analyzed_at);
    reportDate.textContent = `Analyzed on ${dateObj.toLocaleDateString()} at ${dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    reportFilename.textContent = `File: ${report.resume?.filename || "Extracted PDF"}`;

    // Animate circular gauge
    animateScoreGauge(report.match_score);

    // Summary Advice Markup
    const formattedSummary = report.improvement_suggestions.summary.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    analysisSummary.innerHTML = formattedSummary;

    // Render Skills Mapping Chips (Tab 1)
    renderSkillsChips(report.matched_skills, report.missing_skills);

    // Render Bullet Point Optimization (Tab 2)
    renderBulletOptimizer(report.improvement_suggestions.bullets);

    // Render Skill Development Syllabus (Tab 3)
    renderUpSkillingSyllabus(
        report.improvement_suggestions.skills_to_acquire,
        report.improvement_suggestions.education_certification
    );
}

// Gauge Dial Circle Calculator
function animateScoreGauge(targetScore) {
    // Circle length is 2*PI*radius (2 * 3.14159 * 50 = 314)
    const strokeDashoffset = 314 - (314 * targetScore) / 100;
    
    // Choose dynamic glow depending on score tier
    let colorClass = "var(--color-success)";
    if (targetScore < 55) {
        colorClass = "var(--color-danger)";
    } else if (targetScore < 76) {
        colorClass = "var(--color-warning)";
    }

    scoreRing.style.stroke = colorClass;
    scoreRing.style.strokeDashoffset = strokeDashoffset;
    
    // Count up score text animation
    let current = 0;
    const interval = setInterval(() => {
        if (current >= targetScore) {
            scoreText.textContent = `${targetScore}%`;
            clearInterval(interval);
        } else {
            current++;
            scoreText.textContent = `${current}%`;
        }
    }, 15);
}

// Render Skill tag components
function renderSkillsChips(matched, missing) {
    matchedSkillsWrapper.innerHTML = "";
    missingSkillsWrapper.innerHTML = "";

    if (matched.length === 0) {
        matchedSkillsWrapper.innerHTML = `<span class="text-dim" style="font-size:0.85rem">No matching skills identified yet. Add core tech stacks to your resume!</span>`;
    } else {
        matched.forEach(skill => {
            const chip = document.createElement('span');
            chip.className = 'skill-chip matched';
            chip.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ${skill}
            `;
            matchedSkillsWrapper.appendChild(chip);
        });
    }

    if (missing.length === 0) {
        missingSkillsWrapper.innerHTML = `<span class="text-dim" style="font-size:0.85rem">No missing gaps found. Excellent match coverage!</span>`;
    } else {
        missing.forEach(skill => {
            const chip = document.createElement('span');
            chip.className = 'skill-chip missing';
            chip.title = `Add '${skill}' to your resume experience or skills section to bridge the gap.`;
            chip.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                ${skill}
            `;
            missingSkillsWrapper.appendChild(chip);
        });
    }
}

// Render Resume Bullet Rewriting Suggestions
function renderBulletOptimizer(bullets) {
    bulletSuggestionsContainer.innerHTML = "";

    if (!bullets || bullets.length === 0) {
        bulletSuggestionsContainer.innerHTML = `
            <div class="history-empty" style="margin-top:2rem">
                No bullet suggestions generated. Try using standard developer template job configurations.
            </div>
        `;
        return;
    }

    bullets.forEach((bullet, index) => {
        const card = document.createElement('div');
        card.className = 'bullet-card';
        card.innerHTML = `
            <!-- Original weak item -->
            <div class="bullet-state original-state">
                <span class="bullet-label label-danger">Before (Weak & passive phrasing)</span>
                <p>"${bullet.original}"</p>
            </div>
            
            <!-- Optimized high-impact metric item -->
            <div class="bullet-state improved-state">
                <span class="bullet-label label-success">After (Internship Winner suggestion)</span>
                <p>"${bullet.improved}"</p>
            </div>
            
            <!-- Recruiter justification block -->
            <div class="bullet-rationale">
                <strong>Recruiter Rationale:</strong> ${bullet.rationale}
            </div>
        `;
        bulletSuggestionsContainer.appendChild(card);
    });
}

// Render Syllabi lists
function renderUpSkillingSyllabus(concepts, courses) {
    syllabusConceptsWrapper.innerHTML = "";
    syllabusCoursesWrapper.innerHTML = "";

    if (!concepts || concepts.length === 0) {
        syllabusConceptsWrapper.innerHTML = `<li class="syllabus-item">All standard concepts covered in resume background.</li>`;
    } else {
        concepts.forEach(concept => {
            const li = document.createElement('li');
            li.className = 'syllabus-item';
            li.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 8 12 12 16 14"></polyline></svg>
                <span>Target and master: <strong>${concept}</strong></span>
            `;
            syllabusConceptsWrapper.appendChild(li);
        });
    }

    if (!courses || courses.length === 0) {
        syllabusCoursesWrapper.innerHTML = `<li class="syllabus-item">Self-directed projects are recommended.</li>`;
    } else {
        courses.forEach(course => {
            const li = document.createElement('li');
            li.className = 'syllabus-item';
            li.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                <span>Recommended Prep: <strong>${course}</strong></span>
            `;
            syllabusCoursesWrapper.appendChild(li);
        });
    }
}

// 10. Drawer Panels Controls
function openHistoryPanel() {
    historyDrawer.classList.add('open');
    historyBackdrop.classList.add('active');
    loadHistoryData();
}

function closeHistoryPanel() {
    historyDrawer.classList.remove('open');
    historyBackdrop.classList.remove('active');
}

// 11. History REST fetch queries
async function loadHistoryData() {
    try {
        const response = await fetch("/api/history");
        if (!response.ok) throw new Error("Failed to load evaluation logs.");
        
        const historyData = await response.json();
        renderHistoryFeed(historyData);
    } catch (err) {
        console.error("History loading failure: ", err);
    }
}

function renderHistoryFeed(list) {
    historyFeedContainer.innerHTML = "";

    if (list.length === 0) {
        historyFeedContainer.innerHTML = `
            <div class="history-empty">
                No previous assessments stored in log history. Upload your first PDF to generate logs!
            </div>
        `;
        return;
    }

    list.forEach(item => {
        const date = new Date(item.analyzed_at);
        const dateFormatted = `${date.toLocaleDateString()} - ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
        
        let scoreClass = "badge-green";
        if (item.match_score < 55) {
            scoreClass = "badge-red";
        } else if (item.match_score < 76) {
            scoreClass = "badge-yellow";
        }

        const card = document.createElement('div');
        card.className = 'history-item-card';
        // Set click listener to load complete historical report
        card.addEventListener('click', () => loadHistoricalReport(item.id));
        
        card.innerHTML = `
            <div class="history-item-meta">
                <div class="history-filename" title="${item.resume_filename}">${item.resume_filename}</div>
                <div class="history-badge ${scoreClass}">${item.match_score}% Match</div>
            </div>
            <div class="history-role">${item.job_title}</div>
            <div class="history-bottom">
                <span class="history-date">${dateFormatted}</span>
                <button class="btn-delete-history" title="Delete record" onclick="deleteHistoryReport(event, ${item.id})">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            </div>
        `;
        historyFeedContainer.appendChild(card);
    });
}

// Load a specific past report
async function loadHistoricalReport(id) {
    startLoaderAnimations();
    try {
        const response = await fetch(`/api/history/${id}`);
        if (!response.ok) throw new Error("Failed to load historical profile details.");
        
        const reportData = await response.json();
        renderAnalysisReport(reportData);
        closeHistoryPanel();
        showToast(`Reloaded analysis for ${reportData.resume.filename}`, "success");
    } catch (err) {
        showToast(err.message, "error");
    } finally {
        stopLoaderAnimations();
    }
}

// Delete a historical record
async function deleteHistoryReport(event, id) {
    // Prevent loading the report when clicking delete
    event.stopPropagation();
    
    if (!confirm("Are you sure you want to delete this historical resume analysis report?")) return;

    try {
        const response = await fetch(`/api/history/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Failed to delete the report.");
        
        showToast("Assessment report deleted successfully.", "success");
        // Reload history listings
        loadHistoryData();
        
        // If the deleted report is currently shown in the active dashboard, reload page state
        // or just clear the dashboard
        placeholderContainer.style.display = "flex";
        resultsPanel.style.display = "none";
        
    } catch (err) {
        showToast(err.message, "error");
    }
}

// 12. Floating Toast message notification helper
function showToast(message, type = "success") {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === "success" 
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

    toast.innerHTML = `
        ${icon}
        <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Fade out after 4 seconds
    setTimeout(() => {
        toast.style.animation = "fadeIn 0.3s reverse forwards";
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}
