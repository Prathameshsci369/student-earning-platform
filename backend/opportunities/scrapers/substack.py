"""
Substack RSS scraper for newsletter-based earning opportunities.
Curates popular newsletters about money, career, and side hustles.
"""

from .base import BaseScraper
from .rss_parser import parse_rss_feed
from .utils import extract_skills_from_text


class SubstackScraper(BaseScraper):
    platform_name = "Substack"
    income_type = "Long-term Income"
    category = "Blogging"

    # Curated list of popular Substack newsletters about earning
    NEWSLETTERS = [
        "https://lennyrachitsky.substack.com/feed",  # Lenny's Newsletter (product/business)
        "https://newsletter.pragmaticengineer.com/feed",  # Pragmatic Engineer
        "https://every.to/feed",  # Every (business/tech)
        "https://stratechery.com/feed",  # Stratechery
        "https://paulgraham.com/feed",  # Paul Graham
        "https://nav.al/feed",  # Naval
        "https://jamesclear.com/feed",  # James Clear
        "https://sahilbloom.substack.com/feed",  # Sahil Bloom
        "https://tim.blog/feed",  # Tim Ferriss
        "https://markmanson.net/feed",  # Mark Manson
    ]

    def fetch(self):
        all_items = []
        for newsletter_url in self.NEWSLETTERS:
            items = parse_rss_feed(newsletter_url)
            for item in items:
                item["_newsletter"] = newsletter_url
            all_items.extend(items)
        return all_items

    def parse(self, raw_data):
        parsed = []

        for item in raw_data:
            title = item.get("title", "")
            description = item.get("description", "")

            skills = extract_skills_from_text(title + " " + description)

            # Substack/newsletter skills
            substack_skills = ["Blogging", "Writing", "Content Creation", "Newsletter", "Marketing"]
            for ss in substack_skills:
                if ss.lower() in (title + description).lower() and ss not in skills:
                    skills.append(ss)

            parsed_item = {
                "title": title,
                "description": description,
                "external_link": item.get("external_link", ""),
                "date_posted": item.get("date_posted"),
                "skills_required": skills,
                "skill_level": "Beginner",
                "pay_range": "Variable - subscription & sponsorship revenue",
                "pay_min": None,
                "pay_max": None,
                "pay_currency": "INR",
                "location_type": "Remote",
            }
            parsed.append(parsed_item)

        return parsed