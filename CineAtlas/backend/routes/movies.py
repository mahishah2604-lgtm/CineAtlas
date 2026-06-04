from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from database.db import store
from models.schemas import RatingCreate, ReviewCreate, WatchlistEntryUpdate
from scraper.imdb import scrape_imdb_title, search_imdb
from utils.security import current_user, make_id

router = APIRouter(prefix="/movies", tags=["movies"])


@router.get("/trending")
def trending(
    limit: int = Query(18, ge=1, le=60),
    page: int = Query(1, ge=1),
    genre: Optional[str] = None,
    kind: Optional[str] = Query(None, pattern="^(movie|series)$"),
    provider: Optional[str] = None,
):
    return {"items": store.movies(limit=limit, skip=(page - 1) * limit, genre=genre, kind=kind, provider=provider), "page": page}


@router.get("/discover")
def discover(limit: int = Query(12, ge=1, le=30), recent: str = ""):
    recent_queries = [item.strip() for item in recent.split(",") if item.strip()]
    return store.discover_sections(limit=limit, recent_queries=recent_queries)


@router.get("/search")
def search(q: str = "", imdb: bool = False, kind: Optional[str] = Query(None, pattern="^(movie|series)$")):
    local = store.search_movies(q, limit=24, kind=kind)
    if imdb and q and len(local) < 4:
        external = search_imdb(q)
        seen = {movie["id"] for movie in local}
        local.extend(movie for movie in external if movie["id"] not in seen)
    return {"items": local, "autocomplete": store.search_autocomplete(q, kind=kind)}


@router.get("/search/insights")
def search_insights(kind: Optional[str] = Query(None, pattern="^(movie|series)$")):
    return store.search_insights(kind=kind)


@router.get("/compare")
def compare(ids: str):
    movies = [store.get_movie(movie_id) for movie_id in ids.split(",") if movie_id]
    return {"items": [movie for movie in movies if movie]}


@router.get("/imdb/{imdb_id}")
def scrape_title(imdb_id: str):
    movie = scrape_imdb_title(imdb_id)
    if not movie:
        raise HTTPException(status_code=404, detail="IMDb title could not be imported")
    return movie


@router.post("/watchlist")
def update_watchlist(payload: WatchlistEntryUpdate, user: dict = Depends(current_user)):
    if not store.get_movie(payload.movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    return store.update_watchlist_entry(user["id"], payload.model_dump())


@router.delete("/watchlist/{movie_id}")
def remove_watchlist(movie_id: str, user: dict = Depends(current_user)):
    return store.remove_watchlist_entry(user["id"], movie_id)


@router.get("/watchlist/me")
def my_watchlist(user: dict = Depends(current_user)):
    return store.watchlist_view(user["id"])


@router.post("/{movie_id}/reviews")
def create_review(movie_id: str, payload: ReviewCreate, user: dict = Depends(current_user)):
    movie = store.get_movie(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    review = {
        "id": make_id("rev"),
        "movie_id": movie_id,
        "movie_title": movie["title"],
        "user_id": user["id"],
        "user_name": user["name"],
        "content": payload.content,
        "rating": payload.rating,
        "spoiler": payload.spoiler,
        "created_at": datetime.utcnow(),
    }
    return store.save_review(review)


@router.post("/{movie_id}/rating")
def rate_movie(movie_id: str, payload: RatingCreate, user: dict = Depends(current_user)):
    if not store.get_movie(movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    return store.save_rating({"user_id": user["id"], "movie_id": movie_id, "rating": payload.rating, "created_at": datetime.utcnow()})


@router.get("/{movie_id}")
def details(movie_id: str):
    movie = store.get_movie(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    related = [store.get_movie(item) for item in movie.get("related_movies", [])]
    movie["related"] = [item for item in related if item]
    return movie
