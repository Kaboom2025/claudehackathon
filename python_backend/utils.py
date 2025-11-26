"""Utility functions for the application"""

import re
import uuid
from typing import Optional, List, Dict, Any
from datetime import datetime


def generate_id(prefix: str = "") -> str:
    """Generate a unique ID with optional prefix"""
    unique_id = str(uuid.uuid4())[:8]
    return f"{prefix}_{unique_id}" if prefix else unique_id


def sanitize_latex(latex: str) -> str:
    """Sanitize LaTeX code for safe processing"""
    # Remove null bytes
    latex = latex.replace("\x00", "")

    # Ensure proper encoding
    latex = latex.encode("utf-8", errors="replace").decode("utf-8")

    return latex


def extract_latex_errors(pdflatex_output: str) -> List[str]:
    """Extract error messages from pdflatex output"""
    errors = []
    lines = pdflatex_output.split("\n")

    for i, line in enumerate(lines):
        if "Error" in line or "error" in line:
            # Include context lines
            context_start = max(0, i - 2)
            context_end = min(len(lines), i + 3)
            error_context = "\n".join(lines[context_start:context_end])
            errors.append(error_context)

    return errors


def truncate_text(text: str, max_length: int = 100, suffix: str = "...") -> str:
    """Truncate text to max length with ellipsis"""
    if len(text) <= max_length:
        return text
    return text[: max_length - len(suffix)] + suffix


def estimate_text_lines(text: str, chars_per_line: int = 80) -> int:
    """Estimate number of lines text will take"""
    return max(1, len(text) // chars_per_line)


def calculate_space_remaining(used_lines: int, total_lines: int = 50) -> float:
    """Calculate space remaining as percentage (for 1-page resume)"""
    if total_lines <= 0:
        return 0.0
    return max(0.0, (total_lines - used_lines) / total_lines * 100)


def is_valid_latex_document(latex: str) -> bool:
    """Check if LaTeX string appears to be a valid document"""
    # Must have document class and content
    has_doc_class = bool(re.search(r"\\documentclass", latex))
    has_begin_doc = bool(re.search(r"\\begin\{document\}", latex))
    has_end_doc = bool(re.search(r"\\end\{document\}", latex))

    return has_doc_class and has_begin_doc and has_end_doc


def extract_sections_from_latex(latex: str) -> List[str]:
    """Extract section names from LaTeX resume"""
    sections = re.findall(r"\\section\{([^}]+)\}", latex, re.IGNORECASE)
    return sections


def count_latex_entries(latex: str, section: Optional[str] = None) -> int:
    """Count resume entries in LaTeX"""
    if section:
        # Count entries in specific section
        section_pattern = rf"\\section\{{{re.escape(section)}\}}(.*?)(?:\\section|\\end{{document}})"
        section_match = re.search(section_pattern, latex, re.IGNORECASE | re.DOTALL)
        if section_match:
            section_content = section_match.group(1)
        else:
            return 0
    else:
        section_content = latex

    # Count common entry markers
    entry_patterns = [
        r"\\resumeItem",
        r"\\item\{",
        r"\\textbf\{[^}]+\}\s*\\hfill",
    ]

    count = 0
    for pattern in entry_patterns:
        count += len(re.findall(pattern, section_content))

    return count


def merge_keyword_mappings(
    base_mapping: Dict[str, str],
    additional_mapping: Dict[str, str],
) -> Dict[str, str]:
    """Merge two keyword mappings, with additional_mapping taking precedence"""
    merged = base_mapping.copy()
    merged.update(additional_mapping)
    return merged


def extract_domain_from_email(email: str) -> Optional[str]:
    """Extract domain from email address"""
    match = re.search(r"@(.+)$", email)
    return match.group(1) if match else None


def format_timestamp(dt: Optional[datetime] = None) -> str:
    """Format datetime to ISO string"""
    if dt is None:
        dt = datetime.utcnow()
    return dt.isoformat()


def parse_timestamp(timestamp_str: str) -> Optional[datetime]:
    """Parse ISO timestamp string"""
    try:
        return datetime.fromisoformat(timestamp_str.replace("Z", "+00:00"))
    except (ValueError, TypeError):
        return None


class RateLimiter:
    """Simple in-memory rate limiter"""

    def __init__(self):
        self.calls: Dict[str, List[datetime]] = {}

    def is_allowed(self, identifier: str, max_calls: int, window_seconds: int) -> bool:
        """Check if action is allowed under rate limit"""
        now = datetime.utcnow()

        if identifier not in self.calls:
            self.calls[identifier] = []

        # Remove old calls outside window
        self.calls[identifier] = [
            call_time for call_time in self.calls[identifier]
            if (now - call_time).total_seconds() < window_seconds
        ]

        if len(self.calls[identifier]) < max_calls:
            self.calls[identifier].append(now)
            return True

        return False


def bytes_to_human_readable(bytes_size: int) -> str:
    """Convert bytes to human-readable format"""
    for unit in ["B", "KB", "MB", "GB"]:
        if bytes_size < 1024:
            return f"{bytes_size:.1f}{unit}"
        bytes_size /= 1024
    return f"{bytes_size:.1f}TB"
