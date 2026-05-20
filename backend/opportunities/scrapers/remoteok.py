"""
RemoteOK scraper - refactored from existing scrapers.py
"""

from .base import BaseScraper
from .rss_parser import parse_rss_feed
from .utils import extract_skills_from_text, parse_pay_range, infer_skill_level


class RemoteOKScraper(BaseScraper):
    platform_name = "RemoteOK"
    income_type = "Active Work"
    category = "Freelancing"
    feed_url = "https://remoteok.com/remote-dev-jobs/rss"

    def fetch(self):
        return parse_rss_feed(self.feed_url)

    def parse(self, raw_data):
        parsed = []

        for item in raw_data:
            title = item.get("title", "")
            description = item.get("description", "")

            # Extract skills from title + description
            skills = extract_skills_from_text(title + " " + description)

            # Try to parse pay range
            pay_range, pay_min, pay_max, currency = parse_pay_range(description)

            # Infer skill level
            skill_level = infer_skill_level(title, skills)

            parsed_item = {
                "title": title,
                "description": description,
                "external_link": item.get("external_link", ""),
                "date_posted": item.get("date_posted"),
                "skills_required": skills,
                "skill_level": skill_level,
                "pay_range": pay_range,
                "pay_min": pay_min,
                "pay_max": pay_max,
                "pay_currency": currency,
                "location_type": "Remote",
            }
            parsed.append(parsed_item)

        return parsed