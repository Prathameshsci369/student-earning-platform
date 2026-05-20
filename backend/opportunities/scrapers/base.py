"""
Abstract base class for all scrapers.
"""

from abc import ABC, abstractmethod
from typing import List, Dict
from datetime import datetime
from config.firebase_config import db


class BaseScraper(ABC):
    """
    Base scraper class. All platform scrapers must inherit this.
    """
    platform_name: str = ""
    income_type: str = ""
    category: str = ""
    feed_url: str = ""

    def __init__(self):
        if not self.platform_name:
            raise ValueError("platform_name must be set")

    @abstractmethod
    def fetch(self) -> List[Dict]:
        """
        Fetch raw data from source (RSS, API, etc).
        Returns list of raw items.
        """
        pass

    def parse(self, raw_data: List[Dict]) -> List[Dict]:
        """
        Parse raw data into standardized dicts.
        Override if platform needs custom parsing.
        """
        return raw_data

    def normalize(self, parsed_items: List[Dict]) -> List[Dict]:
        """
        Convert parsed items to standard Opportunity schema.
        """
        normalized = []

        for item in parsed_items:
            opp = {
                "id": f"{self.platform_name.lower().replace(' ', '_')}_{self._generate_id(item)}",
                "title": item.get("title", "")[:200],
                "platform": self.platform_name,
                "category": self.category,
                "income_type": self.income_type,
                "skills_required": item.get("skills_required", []),
                "skill_level": item.get("skill_level", "Intermediate"),
                "pay_range": item.get("pay_range", "Not specified"),
                "pay_min": item.get("pay_min"),
                "pay_max": item.get("pay_max"),
                "pay_currency": item.get("pay_currency", "INR"),
                "description": item.get("description", "")[:2000],
                "external_link": item.get("external_link", ""),
                "date_posted": item.get("date_posted", datetime.utcnow().isoformat()),
                "location_type": item.get("location_type", "Remote"),
                "is_active": True,
                "scraped_at": datetime.utcnow().isoformat(),
            }
            normalized.append(opp)

        return normalized

    def _generate_id(self, item: Dict) -> str:
        """
        Generate unique ID from item data.
        Override per platform if needed.
        """
        import hashlib
        url = item.get("external_link", item.get("title", ""))
        return hashlib.md5(url.encode()).hexdigest()[:12]

    def _check_duplicate(self, opportunity: Dict) -> bool:
        """
        Check if opportunity already exists by external_link.
        Returns True if duplicate found.
        """
        external_link = opportunity.get("external_link")
        if not external_link:
            return False

        existing = (
            db.collection("opportunities")
            .where("external_link", "==", external_link)
            .limit(1)
            .stream()
        )

        return any(True for _ in existing)

    def save(self, opportunities: List[Dict]) -> Dict:
        """
        Save opportunities to Firestore, skipping duplicates.
        Returns: {"inserted": int, "duplicates": int, "errors": int}
        """
        stats = {"inserted": 0, "duplicates": 0, "errors": 0}

        for opp in opportunities:
            try:
                if self._check_duplicate(opp):
                    stats["duplicates"] += 1
                    continue

                db.collection("opportunities").document(opp["id"]).set(opp)
                stats["inserted"] += 1

            except Exception as e:
                print(f"[ERROR] Failed to save opportunity: {e}")
                stats["errors"] += 1

        return stats

    def run(self) -> Dict:
        """
        Execute full scrape pipeline: fetch -> parse -> normalize -> save.
        Returns stats dict.
        """
        print(f"[{self.platform_name}] Starting scrape...")

        try:
            raw = self.fetch()
            print(f"[{self.platform_name}] Fetched {len(raw)} items")

            parsed = self.parse(raw)
            normalized = self.normalize(parsed)
            print(f"[{self.platform_name}] Normalized {len(normalized)} items")

            stats = self.save(normalized)
            print(f"[{self.platform_name}] Done: {stats}")

            return stats

        except Exception as e:
            print(f"[{self.platform_name}] FAILED: {e}")
            return {"inserted": 0, "duplicates": 0, "errors": 1, "error": str(e)}