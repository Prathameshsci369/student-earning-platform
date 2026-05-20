"""
Generic RSS feed parser using feedparser.
"""

import feedparser
from typing import List, Dict
from datetime import datetime


def parse_rss_feed(feed_url: str) -> List[Dict]:
    """
    Parse any RSS feed and return standardized raw items.
    """
    print(f"[RSS] Parsing: {feed_url}")

    try:
        feed = feedparser.parse(feed_url)

        if feed.bozo and feed.bozo_exception:
            print(f"[RSS] Warning: {feed.bozo_exception}")

        items = []

        for entry in feed.entries:
            # Extract published date
            published = entry.get("published", entry.get("updated", ""))
            date_posted = _parse_date(published)

            # Extract tags/categories
            tags = []
            if "tags" in entry:
                tags = [tag.get("term", "") for tag in entry.tags if tag.get("term")]
            elif "category" in entry:
                tags = [entry.category]

            item = {
                "title": entry.get("title", ""),
                "description": entry.get("summary", entry.get("description", "")),
                "external_link": entry.get("link", ""),
                "date_posted": date_posted,
                "raw_tags": tags,
            }
            items.append(item)

        print(f"[RSS] Parsed {len(items)} items from {feed_url}")
        return items

    except Exception as e:
        print(f"[RSS] Error parsing {feed_url}: {e}")
        return []


def _parse_date(date_string: str) -> str:
    """
    Parse various date formats to ISO string.
    """
    if not date_string:
        return datetime.utcnow().isoformat()

    formats = [
        "%a, %d %b %Y %H:%M:%S %z",
        "%a, %d %b %Y %H:%M:%S GMT",
        "%Y-%m-%dT%H:%M:%S%z",
        "%Y-%m-%dT%H:%M:%SZ",
        "%Y-%m-%d %H:%M:%S",
        "%d %b %Y",
    ]

    for fmt in formats:
        try:
            parsed = datetime.strptime(date_string.strip(), fmt)
            return parsed.isoformat()
        except ValueError:
            continue

    # Fallback: try feedparser's parsed date
    try:
        from time import mktime
        import time
        struct = time.strptime(date_string, "%a, %d %b %Y %H:%M:%S %z")
        return datetime.fromtimestamp(mktime(struct)).isoformat()
    except:
        pass

    return datetime.utcnow().isoformat()