"""
Common utilities for scrapers.
"""

import re
from typing import List, Tuple, Optional
from opportunities.constants import MASTER_SKILLS, SKILL_LEVEL_BEGINNER, SKILL_LEVEL_INTERMEDIATE, SKILL_LEVEL_ADVANCED


def extract_skills_from_text(text: str) -> List[str]:
    """
    Extract known skills from text using keyword matching.
    """
    if not text:
        return []

    text_lower = text.lower()
    found_skills = []

    for skill in MASTER_SKILLS:
        # Match whole words only
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        if re.search(pattern, text_lower):
            found_skills.append(skill)

    # Remove duplicates while preserving order
    seen = set()
    unique_skills = []
    for s in found_skills:
        if s not in seen:
            seen.add(s)
            unique_skills.append(s)

    return unique_skills[:10]  # Limit to top 10


def parse_pay_range(text: str) -> Tuple[str, Optional[float], Optional[float], str]:
    """
    Extract pay range from text.
    Returns: (pay_range_string, min, max, currency)
    """
    if not text:
        return "Not specified", None, None, "INR"

    text = text.lower()

    # Look for currency symbols and amounts
    # Match patterns like: $50,000 - $70,000, ₹500/hr, $20-30/hour, etc.

    # USD patterns
    usd_pattern = r'\$[\d,]+(?:\.\d{2})?(?:\s*-\s*\$[\d,]+(?:\.\d{2})?)?(?:\s*(?:per|\/)\s*(?:hour|hr|month|year|annum))?'
    usd_matches = re.findall(usd_pattern, text)

    # INR patterns
    inr_pattern = r'(?:₹|rs\.?|inr)\s*[\d,]+(?:\.\d{2})?(?:\s*-\s*(?:₹|rs\.?|inr)?\s*[\d,]+(?:\.\d{2})?)?(?:\s*(?:per|\/)\s*(?:hour|hr|month|year|annum))?'
    inr_matches = re.findall(inr_pattern, text)

    # Generic number patterns with "k" or "thousand"
    k_pattern = r'[\d,]+(?:\.\d+)?\s*(?:k|thousand)(?:\s*-\s*[\d,]+(?:\.\d+)?\s*(?:k|thousand))?'
    k_matches = re.findall(k_pattern, text)

    all_matches = usd_matches + inr_matches + k_matches

    if all_matches:
        pay_range = all_matches[0]
        # Try to extract min/max
        numbers = re.findall(r'[\d,]+(?:\.\d+)?', pay_range)
        
        # FIX: Filter out empty strings before converting
        numbers = [n.replace(',', '') for n in numbers if n.strip()]
        
        try:
            float_numbers = [float(n) for n in numbers if n]
            
            if len(float_numbers) >= 2:
                return pay_range, float_numbers[0], float_numbers[1], "INR"
            elif len(float_numbers) == 1:
                return pay_range, float_numbers[0], float_numbers[0], "INR"
        except ValueError:
            pass  # Fall through to default

    return "Not specified", None, None, "INR"


def infer_skill_level(title: str, skills: List[str]) -> str:
    """
    Infer skill level from title keywords and number of skills.
    """
    title_lower = title.lower()

    # Senior/Lead/Expert keywords
    senior_keywords = ["senior", "lead", "principal", "staff", "expert", "architect", "manager"]
    if any(kw in title_lower for kw in senior_keywords):
        return SKILL_LEVEL_ADVANCED

    # Junior/Entry keywords
    junior_keywords = ["junior", "entry", "intern", "trainee", "fresher", "beginner", "new grad"]
    if any(kw in title_lower for kw in junior_keywords):
        return SKILL_LEVEL_BEGINNER

    # If many skills required, likely intermediate+
    if len(skills) >= 5:
        return SKILL_LEVEL_ADVANCED
    elif len(skills) >= 3:
        return SKILL_LEVEL_INTERMEDIATE

    return SKILL_LEVEL_INTERMEDIATE  # Default