"""
ProBlogger Job Board scraper.
RSS Feed: https://problogger.com/job-board/feed/
"""

from .base import BaseScraper
from .rss_parser import parse_rss_feed
from .utils import extract_skills_from_text, parse_pay_range, infer_skill_level


class ProBloggerScraper(BaseScraper):
    platform_name = "ProBlogger"
    income_type = "Active Work"
    category = "Freelancing"
    feed_url = "https://problogger.com/job-board/feed/"

    def fetch(self):
        return parse_rss_feed(self.feed_url)

    def parse(self, raw_data):
        parsed = []

        for item in raw_data:
            title = item.get("title", "")
            description = item.get("description", "")

            # ProBlogger is writing-focused
            skills = extract_skills_from_text(title + " " + description)

            # Always include writing-related skills
            writing_skills = ["Writing", "Copywriting", "Content Writing", "Blogging", "SEO"]
            for ws in writing_skills:
                if ws.lower() in (title + description).lower() and ws not in skills:
                    skills.append(ws)

            pay_range, pay_min, pay_max, currency = parse_pay_range(description)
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