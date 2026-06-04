import json
import re
import time
from typing import Dict, List, Optional
from urllib.parse import quote_plus

import requests
from bs4 import BeautifulSoup

from database.db import store
from database.seed_data import FALLBACK_POSTER

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
}


def slugify(title: str, year: Optional[int] = None) -> str:
    text = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return f"{text}-{year}" if year else text


def clean_image_url(url: Optional[str]) -> Optional[str]:
    if not url:
        return None
    url = url.strip()
    if url.startswith("//"):
        url = f"https:{url}"
    if not url.startswith("http"):
        return None
    url = re.sub(r"\._V1_[^.]+(?=\.(jpg|jpeg|png|webp))", "._V1_QL75_UX1200_", url)
    url = re.sub(r"\._AC_[^.]+(?=\.(jpg|jpeg|png|webp))", "._V1_QL75_UX1200_", url)
    url = url.replace("UX182_CR0,0,182,268_AL_", "UX1200_")
    url = url.replace("UX67_CR0,0,67,98_AL_", "UX1200_")
    return url


def validate_image_url(url: Optional[str], retries: int = 2) -> Optional[str]:
    if not url:
        return None
    cleaned = clean_image_url(url)
    if not cleaned:
        return None
    for attempt in range(retries + 1):
        try:
            response = requests.head(cleaned, headers=HEADERS, timeout=5, allow_redirects=True)
            content_type = response.headers.get("content-type", "")
            if response.status_code < 400 and "image" in content_type:
                return cleaned
            response = requests.get(cleaned, headers=HEADERS, timeout=6, stream=True)
            content_type = response.headers.get("content-type", "")
            if response.status_code < 400 and "image" in content_type:
                return cleaned
        except requests.RequestException:
            if attempt < retries:
                time.sleep(0.35 * (attempt + 1))
    return None


def json_ld_data(soup: BeautifulSoup) -> Dict:
    for script in soup.select('script[type="application/ld+json"]'):
        try:
            data = json.loads(script.string or "{}")
            if isinstance(data, dict) and data.get("@type") in {"Movie", "TVSeries"}:
                return data
            if isinstance(data, list):
                for item in data:
                    if isinstance(item, dict) and item.get("@type") in {"Movie", "TVSeries"}:
                        return item
        except json.JSONDecodeError:
            continue
    return {}


def extract_poster(soup: BeautifulSoup, imdb_id: str) -> str:
    cached = store.get_cached_poster(imdb_id)
    if cached:
        return cached
    candidates: List[Optional[str]] = []
    data = json_ld_data(soup)
    image = data.get("image")
    if isinstance(image, list):
        candidates.extend(image)
    else:
        candidates.append(image)
    og = soup.find("meta", property="og:image")
    if og:
        candidates.append(og.get("content"))
    for selector in [
        "div.ipc-media img",
        "img.ipc-image",
        "div[data-testid='hero-media__poster'] img",
        "section[data-testid='Photos'] img",
    ]:
        for img in soup.select(selector):
            src = img.get("src") or img.get("data-src")
            if src:
                candidates.append(src)
            srcset = img.get("srcset")
            if srcset:
                candidates.append(srcset.split(",")[0].split(" ")[0])
    for candidate in candidates:
        valid = validate_image_url(candidate)
        if valid:
            store.cache_poster(imdb_id, valid)
            return valid
    return FALLBACK_POSTER


def extract_people(value) -> List[str]:
    if isinstance(value, list):
        return [item.get("name", str(item)) if isinstance(item, dict) else str(item) for item in value][:8]
    if isinstance(value, dict):
        return [value.get("name", "")]
    return []


def scrape_imdb_title(imdb_id: str) -> Optional[dict]:
    url = f"https://www.imdb.com/title/{imdb_id}/"
    try:
        response = requests.get(url, headers=HEADERS, timeout=10)
        response.raise_for_status()
    except requests.RequestException:
        return None
    soup = BeautifulSoup(response.text, "html.parser")
    data = json_ld_data(soup)
    h1 = soup.find("h1")
    title = data.get("name") or (h1.get_text(strip=True) if h1 else None)
    if not title:
        return None
    year_match = None
    date_published = data.get("datePublished")
    if isinstance(date_published, str):
        year_match = re.search(r"(19|20)\d{2}", date_published)
    if not year_match:
        year_match = re.search(r"(19|20)\d{2}", soup.get_text(" ", strip=True))
    year = int(year_match.group(0)) if year_match else 0
    aggregate = data.get("aggregateRating") if isinstance(data.get("aggregateRating"), dict) else {}
    poster = extract_poster(soup, imdb_id)
    genres = data.get("genre", [])
    if isinstance(genres, str):
        genres = [genres]
    movie = {
        "id": slugify(title, year),
        "imdb_id": imdb_id,
        "title": title,
        "poster": poster,
        "backdrop": poster,
        "rating": float(aggregate.get("ratingValue") or 0),
        "genres": genres[:6],
        "year": year,
        "runtime": 0,
        "cast": extract_people(data.get("actor")),
        "directors": extract_people(data.get("director")),
        "quotes": [],
        "reviews": [],
        "related_movies": [],
        "overview": data.get("description") or "",
        "trailer": "",
    }
    return store.upsert_movie(movie)


def search_imdb(query: str) -> List[dict]:
    try:
        response = requests.get(f"https://www.imdb.com/find/?q={quote_plus(query)}&s=tt&ttype=ft", headers=HEADERS, timeout=10)
        response.raise_for_status()
    except requests.RequestException:
        return []
    soup = BeautifulSoup(response.text, "html.parser")
    results = []
    for link in soup.select("a[href*='/title/tt']")[:5]:
        match = re.search(r"/title/(tt\d+)/", link.get("href", ""))
        if match:
            movie = scrape_imdb_title(match.group(1))
            if movie:
                results.append(movie)
    return results
