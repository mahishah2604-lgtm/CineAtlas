from collections import Counter
from typing import Iterable

import pandas as pd
from fastapi import APIRouter, Depends

from database.db import store
from utils.security import current_user

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/genres")
def genres():
    counter = Counter()
    for movie in store.aggregate_movies():
        counter.update(movie.get("genres", []))
    return [{"name": name, "value": value} for name, value in counter.most_common()]


@router.get("/ratings")
def ratings():
    movies = store.aggregate_movies()
    buckets = Counter(int(movie.get("rating", 0)) for movie in movies)
    return [{"rating": f"{key}-{key + 1}", "count": buckets.get(key, 0)} for key in range(5, 10)]


@router.get("/overview")
def overview():
    movies = store.aggregate_movies()
    df = pd.DataFrame(movies)
    if df.empty:
        return {"decades": [], "directors": [], "runtime": [], "recommendations": []}
    df["decade"] = (df["year"].fillna(0).astype(int) // 10 * 10).astype(str) + "s"
    def iter_values(values: Iterable | None):
        if values is None:
            return []
        if isinstance(values, float) and pd.isna(values):
            return []
        if isinstance(values, list):
            return values
        return [values]

    directors = Counter(name for row in df.get("directors", []) for name in iter_values(row))
    runtime_bins = {
        "Under 110": int((df["runtime"] < 110).sum()),
        "110-139": int(((df["runtime"] >= 110) & (df["runtime"] < 140)).sum()),
        "140+": int((df["runtime"] >= 140).sum()),
    }
    return {
        "decades": [{"name": key, "value": int(value)} for key, value in df["decade"].value_counts().sort_index().items()],
        "directors": [{"name": key, "value": value} for key, value in directors.most_common(8)],
        "runtime": [{"name": key, "value": value} for key, value in runtime_bins.items()],
        "recommendations": sorted(store.movies(limit=12), key=lambda item: item.get("rating", 0), reverse=True)[:6],
    }


@router.get("/me")
def my_analytics(user: dict = Depends(current_user)):
    return store.analytics_overview(user["id"])
