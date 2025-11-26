import re
from typing import Optional, List, Dict, Any
from dataclasses import dataclass, asdict
from enum import Enum


@dataclass
class ContactInfo:
    """Extracted contact information"""
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    links: List[str] = None

    def __post_init__(self):
        if self.links is None:
            self.links = []


@dataclass
class ResumeEntry:
    """Single resume entry (experience, project, education)"""
    id: str
    name: str
    role: Optional[str] = None
    duration: Optional[str] = None
    description: str = ""
    skills: List[str] = None
    metrics: List[str] = None
    latex_block: str = ""

    def __post_init__(self):
        if self.skills is None:
            self.skills = []
        if self.metrics is None:
            self.metrics = []


@dataclass
class ResumeSection:
    """Resume section with entries"""
    title: str
    entries: List[ResumeEntry] = None

    def __post_init__(self):
        if self.entries is None:
            self.entries = []


@dataclass
class ParsedResume:
    """Fully parsed resume structure"""
    contact: ContactInfo
    sections: List[ResumeSection]
    original_latex: str


class LaTeXParser:
    """Parse LaTeX resume into structured data"""

    def __init__(self):
        self.entry_counter = 0

    def parse(self, latex_content: str) -> ParsedResume:
        """Parse LaTeX resume and extract structure"""
        contact = self._extract_contact(latex_content)
        sections = self._extract_sections(latex_content)

        return ParsedResume(
            contact=contact,
            sections=sections,
            original_latex=latex_content,
        )

    def _extract_contact(self, latex: str) -> ContactInfo:
        """Extract contact information from LaTeX"""
        contact = ContactInfo()

        # Extract name (typically first \textbf or \huge text near top)
        name_match = re.search(
            r"\\textbf\{([^}]+)\}|\\huge\s+([^\\]+)",
            latex[:500],
            re.IGNORECASE,
        )
        if name_match:
            contact.name = (name_match.group(1) or name_match.group(2)).strip()

        # Extract email
        email_match = re.search(r"([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})", latex)
        if email_match:
            contact.email = email_match.group(1)

        # Extract phone
        phone_match = re.search(r"(\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4})", latex)
        if phone_match:
            contact.phone = phone_match.group(1).strip()

        # Extract links (URLs)
        links = re.findall(r"(https?://[^\s}]+|github\.com/[^\s}]+|linkedin\.com/in/[^\s}]+)", latex)
        contact.links = list(set(links))

        return contact

    def _extract_sections(self, latex: str) -> List[ResumeSection]:
        """Extract sections from LaTeX resume"""
        sections = []

        # Find all section definitions
        section_pattern = r"\\section\{([^}]+)\}"
        section_matches = list(re.finditer(section_pattern, latex, re.IGNORECASE))

        for i, match in enumerate(section_matches):
            section_title = match.group(1)

            # Get content until next section or end of document
            start_pos = match.end()
            end_pos = (
                section_matches[i + 1].start() if i + 1 < len(section_matches) else len(latex)
            )
            section_content = latex[start_pos:end_pos]

            # Extract entries from section content
            entries = self._extract_entries_from_section(section_title, section_content)

            if entries:
                sections.append(ResumeSection(title=section_title, entries=entries))

        return sections

    def _extract_entries_from_section(
        self, section_title: str, content: str
    ) -> List[ResumeEntry]:
        """Extract individual entries from section content"""
        entries = []

        # Different parsing strategies based on section type
        if section_title.lower() == "experience":
            entries = self._parse_experience_entries(content)
        elif section_title.lower() == "projects":
            entries = self._parse_project_entries(content)
        elif section_title.lower() == "education":
            entries = self._parse_education_entries(content)
        else:
            # Generic entry extraction
            entries = self._parse_generic_entries(content)

        return entries

    def _parse_experience_entries(self, content: str) -> List[ResumeEntry]:
        """Parse experience/job entries"""
        entries = []

        # Pattern: \resumeItem{title} or \cventry or similar
        item_patterns = [
            r"\\resumeItem\{([^}]+)\}[^\\]*",
            r"\\textbf\{([^}]+)\}[^\\]*?(\d{4}[^\\]*)",
            r"\\cventry\{([^}]+)\}",
        ]

        for pattern in item_patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                title = match.group(1)
                latex_block = match.group(0)

                entry = ResumeEntry(
                    id=f"entry_{self.entry_counter}",
                    name=title,
                    description=latex_block,
                    latex_block=latex_block,
                )
                self.entry_counter += 1

                # Extract skills
                skills = self._extract_skills(latex_block)
                if skills:
                    entry.skills = skills

                # Extract metrics (numbers/achievements)
                metrics = self._extract_metrics(latex_block)
                if metrics:
                    entry.metrics = metrics

                entries.append(entry)

        return entries

    def _parse_project_entries(self, content: str) -> List[ResumeEntry]:
        """Parse project entries"""
        entries = []

        # Common project patterns
        patterns = [
            r"\\resumeProjectHeading\{\{([^}]+)\}",
            r"\\textbf\{([^}]+)\}\s*\|?\s*([^\\]*)",
        ]

        for pattern in patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                name = match.group(1)
                latex_block = match.group(0)

                entry = ResumeEntry(
                    id=f"entry_{self.entry_counter}",
                    name=name,
                    description=latex_block,
                    latex_block=latex_block,
                )
                self.entry_counter += 1

                # Extract skills and metrics
                entry.skills = self._extract_skills(latex_block)
                entry.metrics = self._extract_metrics(latex_block)

                entries.append(entry)

        return entries

    def _parse_education_entries(self, content: str) -> List[ResumeEntry]:
        """Parse education entries"""
        entries = []

        # Education patterns
        patterns = [
            r"\\textbf\{([^}]+)\}[^\\]*?\\textit\{([^}]+)\}",
            r"(\w+.*?University|College)[^\\]*",
        ]

        for pattern in patterns:
            matches = re.finditer(pattern, content)
            for match in matches:
                name = match.group(1) if match.lastindex >= 1 else match.group(0)
                latex_block = match.group(0)

                entry = ResumeEntry(
                    id=f"entry_{self.entry_counter}",
                    name=name,
                    description=latex_block,
                    latex_block=latex_block,
                )
                self.entry_counter += 1
                entries.append(entry)

        return entries

    def _parse_generic_entries(self, content: str) -> List[ResumeEntry]:
        """Generic entry parsing for unknown sections"""
        entries = []

        # Split by common delimiters
        entry_blocks = re.split(r"\\resumeItem|\\item", content)

        for block in entry_blocks[1:]:  # Skip first empty split
            if block.strip():
                # Extract first meaningful text as name
                name_match = re.search(r"\{([^}]+)\}", block)
                name = name_match.group(1) if name_match else block[:50]

                entry = ResumeEntry(
                    id=f"entry_{self.entry_counter}",
                    name=name,
                    description=block,
                    latex_block=block,
                )
                self.entry_counter += 1

                entry.skills = self._extract_skills(block)
                entry.metrics = self._extract_metrics(block)
                entries.append(entry)

        return entries

    def _extract_skills(self, text: str) -> List[str]:
        """Extract technical skills from text"""
        # Common programming languages and tools
        skill_keywords = [
            "Python", "JavaScript", "TypeScript", "Java", "C\\+\\+", "C#", "Go", "Rust",
            "React", "Vue", "Angular", "Django", "FastAPI", "Express", "Node",
            "SQL", "PostgreSQL", "MongoDB", "Redis", "Docker", "Kubernetes",
            "AWS", "GCP", "Azure", "Git", "Linux", "HTML", "CSS",
        ]

        skills = []
        for skill in skill_keywords:
            if re.search(rf"\b{skill}\b", text, re.IGNORECASE):
                skills.append(skill)

        return list(set(skills))

    def _extract_metrics(self, text: str) -> List[str]:
        """Extract quantifiable achievements/metrics"""
        metrics = []

        # Look for percentage improvements
        percentages = re.findall(r"(\d+(?:\.\d+)?%)", text)
        metrics.extend(percentages)

        # Look for numeric achievements
        numbers = re.findall(r"(\d+(?:\.\d+)?[KMB]?\+?)\s*(?:users|customers|downloads|active|concurrent|reduction|increase|improvement)", text, re.IGNORECASE)
        metrics.extend(numbers)

        return list(set(metrics))


def parse_additional_projects(text: str) -> List[Dict[str, Any]]:
    """Parse additional projects from plain text"""
    items = []

    # Split by common delimiters or blank lines
    blocks = re.split(r"\n\n+|\n[-–]\s*", text)

    for i, block in enumerate(blocks):
        if not block.strip():
            continue

        lines = block.strip().split("\n")
        name = lines[0].strip() if lines else ""

        description = "\n".join(lines[1:]) if len(lines) > 1 else ""

        parser = LaTeXParser()
        skills = parser._extract_skills(description)
        metrics = parser._extract_metrics(description)

        items.append({
            "id": f"additional_{i}",
            "name": name,
            "description": description,
            "skills": skills,
            "metrics": metrics,
        })

    return items
