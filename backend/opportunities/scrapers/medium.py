"""
Medium RSS scraper for blogging opportunities.
Uses topic tags to find articles about earning money, side hustles, etc.
"""

from .base import BaseScraper
from .rss_parser import parse_rss_feed
from .utils import extract_skills_from_text


class MediumScraper(BaseScraper):
    platform_name = "Medium"
    income_type = "Long-term Income"
    category = "Blogging"

    # Tags to scrape for blogging-related content
    TAGS = [
        "freelance",
        "side-hustle",
        "passive-income",
        "make-money-online",
        "blogging-tips",
        "content-creation",
    ]

    def fetch(self):
        all_items = []
        for tag in self.TAGS:
            url = f"https://medium.com/feed/tag/{tag}"
            items = parse_rss_feed(url)
            for item in items:
                item["_source_tag"] = tag
            all_items.extend(items)
        return all_items

    def parse(self, raw_data):
        parsed = []

        for item in raw_data:
            title = item.get("title", "")
            description = item.get("description", "")
            source_tag = item.get("_source_tag", "")

            # Extract skills from content
            skills = extract_skills_from_text(title + " " + description)

            # Blogging-specific skills
            blog_skills = ["Blogging", "Writing", "SEO", "Content Creation", "WordPress"]
            for bs in blog_skills:
                if bs.lower() in (title + description).lower() and bs not in skills:
                    skills.append(bs)

            parsed_item = {
                "title": title,
                "description": description,
                "external_link": item.get("external_link", ""),
                "date_posted": item.get("date_posted"),
                "skills_required": skills,
                "skill_level": "Beginner",  # Blogging articles are educational
                "pay_range": "Variable - depends on traffic & monetization",
                "pay_min": None,
                "pay_max": None,
                "pay_currency": "INR",
                "location_type": "Remote",
            }
            parsed.append(parsed_item)

        return parsed