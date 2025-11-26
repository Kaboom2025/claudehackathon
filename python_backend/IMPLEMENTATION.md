# Python Backend Implementation Guide

## Overview

This document details the conversion from TypeScript/Express backend to Python/FastAPI backend with LanGraph-based resume optimization.

## System Components

### 1. Core Application (`main.py`)

FastAPI application with:
- CORS middleware for client integration
- Dependency injection for database and authentication
- Error handling middleware
- Structured logging

**Key Features:**
- Automatic database initialization on startup
- Request/response validation via Pydantic
- JSON error responses with proper HTTP status codes
- Logging of all API operations

### 2. Database Layer (`database.py`)

SQLAlchemy ORM with:
- User management (Replit Auth compatible)
- User resumes storage
- GitHub repos (placeholder)
- Optimization history
- Database session management

**Tables:**
- `users` - User authentication and profile
- `user_resumes` - LaTeX resumes and additional projects
- `user_github_repos` - Placeholder GitHub integration
- `optimization_history` - Optimization results and metrics
- `sessions` - Replit Auth sessions

### 3. Authentication (`auth.py`)

Dual-mode authentication:
- **Production**: Replit Auth via headers (X-Replit-User-Id, X-Replit-User-Email)
- **Development**: Mock user session-based auth

**Features:**
- Automatic user creation on first login
- User validation from database
- FastAPI dependency injection pattern

### 4. LaTeX Parser (`latex_parser.py`)

Comprehensive LaTeX parsing with:
- Contact information extraction
- Section parsing (Experience, Projects, Education)
- Entry parsing with skills and metrics extraction
- Support for additional projects text parsing

**Capabilities:**
- Regex-based parsing of common LaTeX patterns
- Skill detection from keywords
- Metric extraction (percentages, achievements)
- Generic fallback for unknown formats

**Entry Structure:**
```python
{
  "id": "entry_0",
  "name": "Position/Project Name",
  "role": "Role/Title",
  "duration": "Dates",
  "description": "Full description",
  "skills": ["Python", "PostgreSQL"],
  "metrics": ["25% improvement"],
  "latex_block": "Original LaTeX snippet"
}
```

### 5. Resume Optimizer (`optimizer.py`)

LanGraph-style pipeline with 5 nodes:

#### Node 1: Parse & Extract
```python
async def _node_parse_extract(state)
```
- Parses LaTeX resume using LaTeXParser
- Extracts additional projects from text
- Returns structured resume data

#### Node 2: Select Projects/Experiences
```python
async def _node_select_projects(state)
```
- Uses Claude to score items by relevance
- Selects items for ~80% JD coverage
- Returns reasoning for each selection

#### Node 3: Optimize Keywords
```python
async def _node_optimize_keywords(state)
```
- Extracts target keywords from job description
- Creates mapping of replacements
- Maintains factual accuracy

#### Node 4: Generate LaTeX
```python
async def _node_generate_latex(state, retry=False)
```
- Reconstructs LaTeX with selected items
- Applies keyword optimizations
- Ensures 1-page constraint
- Supports retry with error context

#### Node 5: Compile & Validate
```python
async def _node_compile_validate(state)
```
- Compiles using pdflatex
- Validates page count (must be 1)
- Returns error details
- Gracefully degrades if pdflatex unavailable

**State Management:**
```python
@dataclass
class OptimizationState:
  # Inputs
  original_resume_latex: str
  job_description: str
  additional_projects_text: str

  # Intermediate results
  parsed_resume: Dict
  selected_items: List[Dict]
  keyword_mapping: Dict[str, str]

  # Outputs
  generated_latex: str
  final_latex: str
  compilation_success: bool
```

### 6. API Routes (`main.py`)

#### Authentication
```
GET /api/auth/user
```
Returns current user profile

#### Resume Management
```
GET /api/resume
POST /api/resume
```
Save and retrieve user resume

#### Core Optimization
```
POST /api/optimize
```
Main optimization endpoint:
- Input: Job description + optional additional projects
- Output: Optimized LaTeX + selected items + keywords

#### History
```
GET /api/history
POST /api/history
```
Manage optimization history

#### GitHub Repos (Placeholder)
```
GET/POST/DELETE /api/github-repos
PATCH /api/github-repos/{id}/toggle
```
Placeholder for Phase 2

### 7. Configuration (`config.py`)

Environment-based configuration using Pydantic Settings:
```python
DATABASE_URL          # PostgreSQL connection string
API_HOST             # Server host
API_PORT             # Server port
ANTHROPIC_API_KEY    # Claude API key
ANTHROPIC_MODEL      # Model selection (default: claude-haiku-4-5)
ENVIRONMENT          # development/production
```

### 8. Error Handling (`exceptions.py`)

Custom exception hierarchy:
```
ResumeOptimizerException (base)
├── AuthenticationError
├── ResumeNotFoundError
├── ValidationError
├── ParseError
├── OptimizationError
│   └── CompilationError
└── DatabaseError
```

Each exception maps to proper HTTP status code.

### 9. Structured Logging (`logging_config.py`)

Multi-level logging:
- **Console**: Human-readable (dev) or JSON (prod)
- **File**: `logs/app.log` - all operations
- **Error File**: `logs/error.log` - errors only
- **Optimization Log**: `logs/optimization.log` - pipeline details

## API Flow

### Optimization Request Flow

```
1. Client POST /api/optimize
   ├─ Validate request (job_description required)
   ├─ Authenticate user
   └─ Fetch user's resume from DB

2. ResumeOptimizer.optimize(state)
   ├─ Node 1: Parse resume
   ├─ Node 2: Score and select items
   ├─ Node 3: Extract and optimize keywords
   ├─ Node 4: Generate LaTeX
   ├─ Node 5: Compile (max 5 attempts)
   │  └─ If failed: retry Node 4 with error context
   └─ Return final state

3. Save to history
   └─ Store optimization record in DB

4. Return response
   ├─ optimized_latex
   ├─ success status
   ├─ selected_items
   ├─ keywords_emphasized
   └─ compilation_attempts
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id VARCHAR PRIMARY KEY,
  email VARCHAR UNIQUE,
  first_name VARCHAR,
  last_name VARCHAR,
  profile_image_url VARCHAR,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### User Resumes Table
```sql
CREATE TABLE user_resumes (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR NOT NULL REFERENCES users(id),
  resume_latex TEXT NOT NULL,
  additional_projects TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Optimization History Table
```sql
CREATE TABLE optimization_history (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR NOT NULL REFERENCES users(id),
  job_description TEXT NOT NULL,
  optimized_latex TEXT NOT NULL,
  selected_items JSONB,
  keywords JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Environment Setup

### Development

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure
cp .env.example .env
# Edit .env with local PostgreSQL URL

# Initialize DB
python -c "from database import init_db; init_db()"

# Run
python main.py
```

### Production (Docker)

```bash
# Build image
docker build -t resume-optimizer-api .

# Run with Docker Compose
docker-compose up -d

# Initialize DB (first run)
docker exec resume_optimizer_api python -c "from database import init_db; init_db()"
```

## Key Differences from TypeScript

| Aspect | TypeScript (Express) | Python (FastAPI) |
|--------|-----------------|-----------|
| Framework | Express | FastAPI |
| ORM | Drizzle | SQLAlchemy |
| Validation | Zod | Pydantic |
| Async | Partial (callbacks) | Native async/await |
| HTTP Client | Fetch API | Anthropic SDK |
| LaTeX | None | PyLaTeX + subprocess |
| Deployment | Node.js | Python ASGI |

## Optimization Pipeline Details

### Claude Prompts

Each node uses carefully crafted prompts:

**Node 2 Selection:**
- Inputs: All resume items, job description
- Process: Score by relevance, select for coverage
- Output: JSON with selected_ids and reasoning

**Node 3 Keywords:**
- Inputs: Selected items, job description keywords
- Process: Map original→optimized phrases
- Output: JSON with target_keywords and replacements

**Node 4 Generation:**
- Inputs: Original LaTeX, selected items, keyword mapping
- Process: Reconstruct while applying optimizations
- Output: Valid, compilable LaTeX (1 page)

**Error Context (Node 4 Retry):**
```
Previous compilation error:
[error message from pdflatex]
Please fix this error in the generated LaTeX.
```

### Retry Logic

```
If compilation fails:
  Attempt count += 1
  If attempt < 5:
    Pass error context to Node 4
    Regenerate LaTeX
    Recompile
  Else:
    Return last valid LaTeX or last attempt
```

## Testing

### Manual Testing

```bash
# Save resume
curl -X POST http://localhost:8000/api/resume \
  -H "X-Replit-User-Id: test-user" \
  -H "Content-Type: application/json" \
  -d '{"resume_latex": "\\documentclass{article}...", "additional_projects": ""}'

# Optimize
curl -X POST http://localhost:8000/api/optimize \
  -H "X-Replit-User-Id: test-user" \
  -H "Content-Type: application/json" \
  -d '{"job_description": "Senior Python developer..."}'
```

### Unit Testing (Future)

Structure for pytest:
```
tests/
├── test_auth.py
├── test_latex_parser.py
├── test_optimizer.py
├── test_routes.py
└── fixtures/
    ├── sample_resume.tex
    └── sample_jd.txt
```

## Performance Considerations

### Latency Targets
- Parse: 1-2s
- Select: 5-10s
- Keywords: 5-10s
- Generate: 10-15s
- Compile: 5-10s
- **Total**: 30-60s

### Optimization Tips
1. Cache LaTeX parser regex patterns
2. Batch LLM calls if possible
3. Use connection pooling for DB
4. Implement request timeouts
5. Add rate limiting for public API

### Scaling
1. Use Celery for background optimization
2. Add Redis for caching
3. Implement request queuing
4. Use connection pools

## Troubleshooting

### Common Issues

**"pdflatex not found"**
- Install: `apt-get install texlive-latex-base texlive-latex-extra`
- Or degrades gracefully (returns generated LaTeX without validation)

**Database connection fails**
- Check DATABASE_URL format
- Verify PostgreSQL running and accessible
- Ensure database created

**Authentication fails**
- Check Replit Auth headers in production
- Verify mock user setup in development
- Check user exists in database

**Low LaTeX quality**
- Examine parsed resume structure
- Check keyword mapping accuracy
- Review Claude output from each node
- Test with simpler resume first

## Future Enhancements

### Phase 2
- GitHub repository parsing
- Real-time compilation feedback
- Multiple format templates

### Phase 3
- Multi-page resume support
- Batch job processing
- A/B testing framework

### Phase 4
- User feedback loop
- ML-based selection refinement
- Advanced ATS optimization

## Monitoring

### Metrics to Track
- Optimization success rate
- Average latency per node
- LaTeX compilation failures
- Token usage per optimization
- User retention

### Logging Points
- Node entry/exit
- LLM API calls (input tokens)
- Compilation attempts
- Database operations
- Error details

## References

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [SQLAlchemy ORM](https://docs.sqlalchemy.org/)
- [Anthropic Claude API](https://docs.anthropic.com/)
- [PyLaTeX Documentation](https://jeltef.github.io/PyLaTeX/)
