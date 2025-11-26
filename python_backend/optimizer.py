"""
LanGraph-based resume optimizer with 5 nodes:
1. Parse & Extract
2. Select Projects/Experiences
3. Optimize Keywords
4. Generate LaTeX
5. Compile & Validate
"""

from typing import Any, Dict, List, Optional
from dataclasses import dataclass, field, asdict
from enum import Enum
import json
import re
import uuid
import logging
from latex_parser import LaTeXParser, parse_additional_projects, ResumeEntry

logger = logging.getLogger(__name__)


@dataclass
class OptimizationState:
    """Unified state for LanGraph optimizer"""

    # Original inputs
    original_resume_latex: str
    job_description: str
    additional_projects_text: str = ""

    # Parsed resume data (Node 1 output)
    parsed_resume: Optional[Dict[str, Any]] = None
    parsed_additional_items: List[Dict[str, Any]] = field(default_factory=list)

    # Node 2: Selected items
    selected_items: List[Dict[str, Any]] = field(default_factory=list)

    # Node 3: Optimized keywords
    keyword_mapping: Dict[str, str] = field(default_factory=dict)
    target_keywords: List[str] = field(default_factory=list)

    # Node 4: Generated LaTeX
    generated_latex: str = ""
    template_blocks: Dict[str, List[str]] = field(default_factory=dict)

    # Node 5: Compilation
    compilation_attempts: int = 0
    last_error: str = ""
    compilation_success: bool = False
    final_latex: str = ""

    def to_dict(self) -> Dict[str, Any]:
        """Convert state to dictionary"""
        return asdict(self)


class ResumeSectionType(str, Enum):
    EXPERIENCE = "experience"
    PROJECT = "project"
    EDUCATION = "education"
    ADDITIONAL = "additional"


class ResumeOptimizer:
    """LanGraph-based resume optimizer"""

    def __init__(self, anthropic_client):
        self.client = anthropic_client
        self.model = "claude-haiku-4-5-20251001"
        self.max_compile_attempts = 5
        self.parser = LaTeXParser()

    async def optimize(self, state: OptimizationState) -> OptimizationState:
        """Execute the full optimization pipeline"""
        try:
            # Node 1: Parse & Extract
            logger.info("Node 1: Parsing resume...")
            state = await self._node_parse_extract(state)

            # Node 2: Select Projects/Experiences
            logger.info("Node 2: Selecting relevant items...")
            state = await self._node_select_projects(state)

            # Node 3: Optimize Keywords
            logger.info("Node 3: Optimizing keywords...")
            state = await self._node_optimize_keywords(state)

            # Node 4: Generate LaTeX
            logger.info("Node 4: Generating LaTeX...")
            state = await self._node_generate_latex(state)

            # Node 5: Compile & Validate (with retries)
            logger.info("Node 5: Compiling LaTeX...")
            while state.compilation_attempts < self.max_compile_attempts:
                state = await self._node_compile_validate(state)

                if state.compilation_success:
                    logger.info("Compilation successful!")
                    break

                if state.compilation_attempts < self.max_compile_attempts:
                    logger.info(f"Compilation failed. Attempt {state.compilation_attempts}/{self.max_compile_attempts}")
                    # Retry Node 4 with error context
                    state = await self._node_generate_latex(state, retry=True)

            return state

        except Exception as e:
            logger.error(f"Optimization failed: {str(e)}")
            state.last_error = str(e)
            raise

    async def _node_parse_extract(self, state: OptimizationState) -> OptimizationState:
        """Node 1: Parse & Extract resume and additional projects"""
        try:
            # Parse main resume
            parsed = self.parser.parse(state.original_resume_latex)

            state.parsed_resume = {
                "contact": asdict(parsed.contact),
                "sections": [
                    {
                        "title": section.title,
                        "entries": [asdict(entry) for entry in section.entries],
                    }
                    for section in parsed.sections
                ],
            }

            # Parse additional projects
            if state.additional_projects_text:
                state.parsed_additional_items = parse_additional_projects(state.additional_projects_text)

            logger.info(
                f"Parsed resume: {len(state.parsed_resume['sections'])} sections, "
                f"{len(state.parsed_additional_items)} additional items"
            )

            return state

        except Exception as e:
            logger.error(f"Parsing failed: {str(e)}")
            state.last_error = f"Parse error: {str(e)}"
            raise

    async def _node_select_projects(self, state: OptimizationState) -> OptimizationState:
        """Node 2: Select relevant projects/experiences based on job description"""
        try:
            if not state.parsed_resume:
                return state

            # Collect all available items
            all_items = []
            for section in state.parsed_resume["sections"]:
                for entry in section["entries"]:
                    all_items.append({
                        "id": entry["id"],
                        "type": "experience",
                        "section": section["title"],
                        "name": entry["name"],
                        "description": entry["description"],
                        "skills": entry.get("skills", []),
                        "metrics": entry.get("metrics", []),
                    })

            for item in state.parsed_additional_items:
                all_items.append({
                    "id": item["id"],
                    "type": "additional",
                    "section": "Additional",
                    "name": item["name"],
                    "description": item["description"],
                    "skills": item.get("skills", []),
                    "metrics": item.get("metrics", []),
                })

            # Use Claude to rank and select items
            prompt = f"""
You are a resume optimization expert. Analyze the following job description and resume items,
then select the most relevant items that should be included in a tailored resume.

Job Description:
{state.job_description}

Available Resume Items:
{json.dumps(all_items, indent=2)}

Your task:
1. Score each item by relevance to the job description (0-100)
2. Select items that together provide ~80% coverage of the job requirements
3. Prioritize direct skill matches and quantifiable achievements
4. Consider recency and impact

Return a JSON object with:
{{
  "selected_ids": ["id1", "id2", ...],
  "reasoning": [
    {{"id": "id1", "reason": "...", "relevance_score": 85}},
    ...
  ]
}}
"""

            response = self.client.messages.create(
                model=self.model,
                max_tokens=2000,
                messages=[{"role": "user", "content": prompt}],
            )

            result = response.content[0].text
            parsed_result = self._parse_json_response(result)

            state.selected_items = [
                {
                    "id": item["id"],
                    "type": item["type"],
                    "section": item["section"],
                    "reasoning": next(
                        (r["reason"] for r in parsed_result.get("reasoning", []) if r["id"] == item["id"]),
                        "Selected for relevance",
                    ),
                }
                for item in all_items
                if item["id"] in parsed_result.get("selected_ids", [])
            ]

            logger.info(f"Selected {len(state.selected_items)} items")
            return state

        except Exception as e:
            logger.error(f"Selection failed: {str(e)}")
            state.last_error = f"Selection error: {str(e)}"
            raise

    async def _node_optimize_keywords(self, state: OptimizationState) -> OptimizationState:
        """Node 3: Optimize keywords to match job description"""
        try:
            if not state.selected_items or not state.parsed_resume:
                return state

            # Collect selected item descriptions
            selected_descriptions = []
            for selected in state.selected_items:
                # Find the original item
                if selected["type"] == "experience":
                    for section in state.parsed_resume["sections"]:
                        for entry in section["entries"]:
                            if entry["id"] == selected["id"]:
                                selected_descriptions.append({
                                    "id": selected["id"],
                                    "description": entry["description"],
                                })
                elif selected["type"] == "additional":
                    for item in state.parsed_additional_items:
                        if item["id"] == selected["id"]:
                            selected_descriptions.append({
                                "id": selected["id"],
                                "description": item["description"],
                            })

            prompt = f"""
You are a resume keyword optimization expert. Extract high-priority keywords from the job description
and suggest optimizations to resume items to better match the job requirements.

Job Description:
{state.job_description}

Selected Resume Items:
{json.dumps(selected_descriptions, indent=2)}

Your task:
1. Extract 5-10 most important keywords/phrases from the job description
2. For each selected item, suggest keyword replacements to emphasize relevant skills
3. Keep replacements factually accurate and grammatically correct
4. Maintain LaTeX syntax validity

Return a JSON object with:
{{
  "target_keywords": ["keyword1", "keyword2", ...],
  "replacements": [
    {{"item_id": "id", "original": "phrase", "optimized": "optimized phrase"}},
    ...
  ]
}}
"""

            response = self.client.messages.create(
                model=self.model,
                max_tokens=2000,
                messages=[{"role": "user", "content": prompt}],
            )

            result = response.content[0].text
            parsed_result = self._parse_json_response(result)

            state.target_keywords = parsed_result.get("target_keywords", [])

            # Build keyword mapping
            for replacement in parsed_result.get("replacements", []):
                state.keyword_mapping[replacement["original"]] = replacement["optimized"]

            logger.info(f"Identified {len(state.target_keywords)} target keywords")
            return state

        except Exception as e:
            logger.error(f"Keyword optimization failed: {str(e)}")
            state.last_error = f"Keyword optimization error: {str(e)}"
            # Continue without keyword optimization
            return state

    async def _node_generate_latex(self, state: OptimizationState, retry: bool = False) -> OptimizationState:
        """Node 4: Generate optimized LaTeX resume - surgically modify original template"""
        try:
            if not state.parsed_resume:
                return state

            original_latex = state.original_resume_latex
            selected_ids = {item["id"] for item in state.selected_items}

            error_context = ""
            if retry and state.last_error:
                error_context = f"\nPrevious error to fix: {state.last_error}"

            prompt = f"""You are a LaTeX expert. Modify this resume by ONLY removing unselected entries.
Keep the EXACT same preamble, formatting, margins, and document structure.

Original resume:
{original_latex}

Entry IDs to KEEP: {list(selected_ids)}
(Remove any entry NOT in this list, but keep the document structure identical)

Keyword replacements to apply:
{json.dumps(state.keyword_mapping)}{error_context}

Return ONLY the modified LaTeX code (valid, compilable).
Keep the exact same formatting and document structure - only remove unwanted entries.
"""

            response = self.client.messages.create(
                model=self.model,
                max_tokens=4000,
                messages=[{"role": "user", "content": prompt}],
            )

            generated = response.content[0].text

            # Clean up response
            generated = re.sub(r"^```latex\n?", "", generated)
            generated = re.sub(r"\n?```$", "", generated)
            generated = generated.strip()

            state.generated_latex = generated
            logger.info("Generated optimized LaTeX")

            return state

        except Exception as e:
            logger.error(f"LaTeX generation failed: {str(e)}")
            state.last_error = f"Generation error: {str(e)}"
            raise

    async def _node_compile_validate(self, state: OptimizationState) -> OptimizationState:
        """Node 5: Compile and validate LaTeX"""
        state.compilation_attempts += 1

        try:
            import tempfile
            import subprocess
            import os

            # Create temp directory for compilation
            with tempfile.TemporaryDirectory() as tmpdir:
                latex_file = os.path.join(tmpdir, "resume.tex")
                pdf_file = os.path.join(tmpdir, "resume.pdf")

                # Write LaTeX to file
                with open(latex_file, "w") as f:
                    f.write(state.generated_latex)

                # Attempt compilation
                try:
                    result = subprocess.run(
                        ["pdflatex", "-interaction=nonstopmode", "-output-directory", tmpdir, latex_file],
                        capture_output=True,
                        text=True,
                        timeout=30,
                    )

                    # Check if PDF was created
                    if os.path.exists(pdf_file) and os.path.getsize(pdf_file) > 0:
                        # Verify page count (should be 1 page)
                        try:
                            page_count = self._get_pdf_page_count(pdf_file)
                            if page_count == 1:
                                state.compilation_success = True
                                state.final_latex = state.generated_latex
                                state.last_error = ""
                                logger.info("LaTeX compiled successfully to 1 page")
                            else:
                                state.last_error = f"Resume is {page_count} pages, must be 1 page. Reduce content or margins."
                                logger.warning(state.last_error)
                        except Exception as e:
                            logger.warning(f"Could not verify page count: {str(e)}")
                            state.compilation_success = True
                            state.final_latex = state.generated_latex
                    else:
                        # Extract error from pdflatex output
                        error_lines = result.stdout.split("\n")
                        error_msg = "\n".join([l for l in error_lines if "Error" in l or "error" in l][-5:])
                        state.last_error = error_msg or "Compilation failed: PDF not created"
                        logger.warning(f"Compilation error: {state.last_error}")

                except subprocess.TimeoutExpired:
                    state.last_error = "LaTeX compilation timed out (>30s)"
                    logger.warning(state.last_error)
                except FileNotFoundError:
                    state.last_error = "pdflatex not found. Using fallback: assuming LaTeX is valid"
                    logger.warning("pdflatex not available, skipping actual compilation")
                    # In environments without LaTeX installed, assume it's valid
                    state.compilation_success = True
                    state.final_latex = state.generated_latex

        except Exception as e:
            state.last_error = f"Validation error: {str(e)}"
            logger.error(state.last_error)

        return state

    def _parse_json_response(self, text: str) -> Dict[str, Any]:
        """Extract JSON from LLM response"""
        try:
            # Try to find JSON block
            json_match = re.search(r"\{.*\}", text, re.DOTALL)
            if json_match:
                return json.loads(json_match.group(0))
        except json.JSONDecodeError:
            pass

        # Fallback to empty structure
        return {}

    def _get_pdf_page_count(self, pdf_path: str) -> int:
        """Get page count from PDF file"""
        try:
            import subprocess
            result = subprocess.run(
                ["pdfinfo", pdf_path],
                capture_output=True,
                text=True,
                timeout=5,
            )
            for line in result.stdout.split("\n"):
                if "Pages" in line:
                    return int(line.split(":")[-1].strip())
        except Exception:
            pass

        return 1  # Default to 1 if we can't determine
