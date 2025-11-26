"""
FastAPI backend for Resume Optimizer
Simple API: take resume + JD + context → return optimized resume
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import logging
import tempfile
import subprocess
import os
import base64

from config import settings
from optimizer import ResumeOptimizer, OptimizationState
from anthropic import Anthropic

# Configure logging
logging.basicConfig(
    level=logging.INFO if settings.environment == "production" else logging.DEBUG,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Resume Optimizer API",
    description="AI-powered resume optimization for specific job descriptions",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# Request/Response Models
# ============================================================================

class OptimizeRequest(BaseModel):
    """Request to optimize a resume"""
    resume_latex: str
    job_description: str
    additional_context: str = ""


class OptimizeResponse(BaseModel):
    """Response with optimized resume"""
    optimized_latex: str
    success: bool
    pdf_base64: str = ""  # Base64 encoded PDF for display
    keywords_emphasized: list[str] = []
    compilation_attempts: int = 0
    errors: list[str] = []


# ============================================================================
# Health Check
# ============================================================================

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok"}


# ============================================================================
# Main Optimization Endpoint
# ============================================================================

@app.post("/optimize", response_model=OptimizeResponse)
async def optimize_resume(request: OptimizeRequest):
    """
    Optimize a resume for a specific job description

    Takes:
    - resume_latex: User's LaTeX resume
    - job_description: Job posting text
    - additional_context: Optional additional projects/experiences

    Returns:
    - optimized_latex: Tailored LaTeX resume (1 page)
    - success: Whether compilation succeeded
    - keywords_emphasized: Keywords focused on
    - compilation_attempts: Number of retries needed
    - errors: Any errors encountered
    """
    try:
        logger.info("Starting resume optimization...")

        # Create optimizer
        client = Anthropic(api_key=settings.anthropic_api_key)
        optimizer = ResumeOptimizer(client)

        # Create optimization state
        state = OptimizationState(
            original_resume_latex=request.resume_latex,
            job_description=request.job_description,
            additional_projects_text=request.additional_context,
        )

        # Run optimization pipeline
        state = await optimizer.optimize(state)

        logger.info(
            f"Optimization complete. Success: {state.compilation_success}, "
            f"Attempts: {state.compilation_attempts}"
        )

        # Compile to PDF and encode as base64
        pdf_base64 = ""
        if state.compilation_success or state.final_latex or state.generated_latex:
            try:
                latex_code = state.final_latex or state.generated_latex
                pdf_base64 = _compile_and_encode_pdf(latex_code)
            except Exception as e:
                logger.warning(f"Could not generate PDF: {str(e)}")

        # Return response
        return OptimizeResponse(
            optimized_latex=state.final_latex or state.generated_latex,
            success=state.compilation_success,
            pdf_base64=pdf_base64,
            keywords_emphasized=state.target_keywords,
            compilation_attempts=state.compilation_attempts,
            errors=[state.last_error] if state.last_error else [],
        )

    except Exception as e:
        logger.error(f"Optimization failed: {str(e)}")
        return OptimizeResponse(
            optimized_latex="",
            success=False,
            pdf_base64="",
            keywords_emphasized=[],
            compilation_attempts=0,
            errors=[str(e)],
        )


def _compile_and_encode_pdf(latex_code: str) -> str:
    """Compile LaTeX to PDF and return as base64 string"""
    try:
        with tempfile.TemporaryDirectory() as tmpdir:
            latex_file = os.path.join(tmpdir, "resume.tex")
            pdf_file = os.path.join(tmpdir, "resume.pdf")

            # Write LaTeX
            with open(latex_file, "w") as f:
                f.write(latex_code)

            # Compile
            result = subprocess.run(
                ["pdflatex", "-interaction=nonstopmode", "-output-directory", tmpdir, latex_file],
                capture_output=True,
                text=True,
                timeout=30,
            )

            # Read PDF and encode
            if os.path.exists(pdf_file):
                with open(pdf_file, "rb") as f:
                    pdf_data = f.read()
                    return base64.b64encode(pdf_data).decode("utf-8")

        return ""
    except Exception as e:
        logger.error(f"PDF compilation failed: {str(e)}")
        return ""


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=settings.environment == "development",
    )
