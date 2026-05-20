"""
Scrapers package.
"""

from .remoteok import RemoteOKScraper
from .weworkremotely import WeWorkRemotelyScraper
from .problogger import ProBloggerScraper
from .medium import MediumScraper
from .substack import SubstackScraper

ALL_SCRAPERS = [
    RemoteOKScraper,
    WeWorkRemotelyScraper,
    ProBloggerScraper,
    MediumScraper,
    SubstackScraper,
]

def get_scraper(platform_name: str):
    """
    Get scraper class by platform name.
    """
    for scraper_class in ALL_SCRAPERS:
        if scraper_class.platform_name == platform_name:
            return scraper_class()
    return None

def get_all_scrapers():
    """
    Get all scraper instances.
    """
    return [s() for s in ALL_SCRAPERS]