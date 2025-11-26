# Resume Optimizer - Python Backend

A LanGraph-based resume optimization system that intelligently tailors resumes for specific job descriptions using Claude Haiku.

## Overview

This backend system implements a 5-node LanGraph pipeline to:

1. **Parse & Extract** - Extract structured data from LaTeX resumes
2. **Select Projects/Experiences** - Intelligently select relevant resume items based on job description
3. **Optimize Keywords** - Map and enhance keywords to match job requirements
4. **Generate LaTeX** - Create optimized LaTeX resume maintaining original formatting
5. **Compile & Validate** - Compile and validate output (1 page, valid LaTeX)

## Architecture

### Technology Stack

- **Framework**: FastAPI
- **Database**: PostgreSQL with SQLAlchemy ORM
- **LLM**: Claude Haiku 4.5 via Anthropic SDK
- **LaTeX Processing**: PyLaTeX, pdflatex
- **Authentication**: Replit Auth (production) / Mock (development)

### Project Structure

```
python_backend/
├── main.py                 # FastAPI application & routes
├── config.py              # Configuration management
├── database.py            # SQLAlchemy models & setup
├── auth.py                # Authentication logic
├── optimizer.py           # LanGraph nodes & optimization pipeline
├── latex_parser.py        # LaTeX parsing utilities
├── schemas.py             # Pydantic request/response models
├── exceptions.py          # Custom exception classes
├── logging_config.py      # Structured logging setup
├── requirements.txt       # Python dependencies
├── Dockerfile            # Docker image
├── docker-compose.yml    # Docker Compose configuration
└── README.md             # This file
```

## Installation

### Prerequisites

- Python 3.11+
- PostgreSQL 13+
- pdflatex (from texlive-latex-base)
- Anthropic API key

### Local Development

1. **Clone and setup**
```bash
cd python_backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Database setup**
```bash
python -c "from database import init_db; init_db()"
```

4. **Run development server**
```bash
python main.py
# or with auto-reload:
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Docker Deployment

1. **Build and run with Docker Compose**
```bash
docker-compose up --build
```

The API will be available at `http://localhost:8000`

## API Endpoints

### Authentication
- `GET /api/auth/user` - Get current user profile

### Resume Management
- `GET /api/resume` - Get user's saved resume
- `POST /api/resume` - Save or update resume

### Resume Optimization (Core Feature)
- `POST /api/optimize` - Optimize resume for a job description

### Optimization History
- `GET /api/history` - Get past optimizations
- `POST /api/history` - Add optimization to history

### GitHub Repos (Placeholder)
- `GET /api/github-repos` - Get user's repos
- `POST /api/github-repos` - Add a repo
- `DELETE /api/github-repos/{id}` - Delete a repo
- `PATCH /api/github-repos/{id}/toggle` - Toggle repo selection

## Optimization Pipeline

### Request Format

```json
{
  "job_description": "Full job posting text",
  "additional_projects": "Optional: text descriptions of extra projects"
}
```

### Response Format

```json
{
  "optimized_latex": "Full LaTeX code (1 page)",
  "success": true,
  "selected_items": [
    {
      "id": "entry_0",
      "type": "experience",
      "section": "Experience",
      "reasoning": "Direct match for required skills"
    }
  ],
  "keywords_emphasized": ["Python", "FastAPI", "PostgreSQL"],
  "compilation_attempts": 1,
  "errors": []
}
```

### Node Details

#### Node 1: Parse & Extract
- Extracts contact info, sections, and entries from LaTeX
- Identifies skills and metrics from descriptions
- Handles multiple entry types (experience, projects, education)

**Input**: Original resume LaTeX + additional projects text
**Output**: Structured parsed resume data

#### Node 2: Select Projects/Experiences
- Analyzes job description to extract key requirements
- Scores all available items by relevance
- Dynamically selects items for ~80% JD coverage

**Input**: Parsed resume + job description
**Output**: List of selected items with reasoning

#### Node 3: Optimize Keywords
- Extracts priority keywords from job description
- Creates keyword mapping (original → optimized)
- Ensures factual accuracy and readability

**Input**: Selected items + job description + parsed resume
**Output**: Keyword mapping + target keywords list

#### Node 4: Generate LaTeX
- Reconstructs LaTeX maintaining original structure
- Applies keyword optimizations
- Ensures 1-page constraint compliance

**Input**: Original LaTeX + selected items + keyword mapping + error context (if retry)
**Output**: New LaTeX code

**Retry Logic**: On compilation failure, passes error context back to Node 4

#### Node 5: Compile & Validate
- Compiles LaTeX using pdflatex
- Validates output (1 page, valid PDF)
- Returns error details for retries

**Input**: Generated LaTeX
**Output**: Compilation success/failure + error messages

**Max Retries**: 5 attempts (default)

## Configuration

Edit `.env` for your environment:

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/resume_optimizer

# API
API_HOST=0.0.0.0
API_PORT=8000

# Claude API
ANTHROPIC_API_KEY=your_key_here

# Environment
ENVIRONMENT=development
```

## Logging

Structured JSON logging to:
- `logs/app.log` - General application logs
- `logs/error.log` - Error-level logs only
- `logs/optimization.log` - Optimization pipeline logs

## Error Handling

Custom exceptions with HTTP mapping:
- `AuthenticationError` → 401 Unauthorized
- `ResumeNotFoundError` → 404 Not Found
- `ValidationError` → 422 Unprocessable Entity
- `ParseError` → 400 Bad Request
- `OptimizationError` → 500 Internal Server Error
- `CompilationError` → 500 Internal Server Error

## Development

### LaTeX Debugging

If LaTeX compilation fails:
1. Check logs in `logs/optimization.log`
2. Verify LaTeX syntax in error messages
3. Ensure pdflatex is installed: `which pdflatex`
4. Test with simple LaTeX document

### Testing Optimization

```bash
curl -X POST http://localhost:8000/api/optimize \
  -H "X-Replit-User-Id: test-user" \
  -H "Content-Type: application/json" \
  -d '{
    "job_description": "Senior Python developer...",
    "additional_projects": ""
  }'
```

## Performance

- Target latency: 30-60 seconds per optimization
- LLM calls: 4-5 per optimization
- Max compilation attempts: 5
- Timeout per LLM call: 30s
- Timeout per compilation: 30s

## Future Enhancements (Phase 2+)

- [ ] GitHub repository parsing and analysis
- [ ] Multi-page resume handling
- [ ] ATS-friendly format validation
- [ ] Batch processing
- [ ] Resume versioning and A/B testing
- [ ] User feedback loop
- [ ] Real-time optimization progress streaming

## Troubleshooting

### Database Connection Error
```
Error: could not connect to database
```
- Check DATABASE_URL in .env
- Verify PostgreSQL is running
- Ensure database exists

### pdflatex Not Found
```
FileNotFoundError: pdflatex not found
```
- Install texlive: `apt-get install texlive-latex-base texlive-latex-extra`
- On macOS: `brew install mactex`

### API Key Error
```
Error: ANTHROPIC_API_KEY not set
```
- Set ANTHROPIC_API_KEY in .env
- Restart server

### Resume Not Found
```
Error: Resume not found. Please save a resume first.
```
- First save a resume via `POST /api/resume`
- Then run optimization

## Support

For issues or questions:
1. Check logs in `logs/` directory
2. Review error messages in API response
3. Verify configuration in .env
4. Check database connectivity
