import os
import re
import uuid
from collections import Counter
from datetime import datetime
from typing import Dict, List, Optional

from dotenv import load_dotenv
from pymongo import ASCENDING, DESCENDING, MongoClient
from pymongo.errors import PyMongoError, ServerSelectionTimeoutError

from database.seed_data import SEED_MOVIES

load_dotenv()


def now() -> datetime:
    return datetime.utcnow()


def make_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:16]}"


class Store:
    def __init__(self) -> None:
        self.client: Optional[MongoClient] = None
        self.db = None
        self.memory_movies: Dict[str, dict] = {movie["id"]: movie.copy() for movie in SEED_MOVIES}
        self.memory_users: Dict[str, dict] = {}
        self.memory_reviews: Dict[str, dict] = {}
        self.memory_ratings: List[dict] = []
        self.memory_watchlists: Dict[str, dict] = {}
        self.memory_lists: Dict[str, dict] = {}
        self.memory_discussions: Dict[str, dict] = {}
        self.memory_activities: List[dict] = []
        self.ready = False
        self.connect()

    def connect(self) -> None:
        uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
        name = os.getenv("MONGO_DB", "cineatlas")
        try:
            self.client = MongoClient(uri, serverSelectionTimeoutMS=1200)
            self.client.admin.command("ping")
            self.db = self.client[name]
            self._ensure_indexes()
            self._seed_movies()
            self.ready = True
        except (PyMongoError, ServerSelectionTimeoutError):
            self.client = None
            self.db = None
            self.ready = False

    def _ensure_indexes(self) -> None:
        self.db.movies.create_index([("id", ASCENDING)], unique=True)
        self.db.movies.create_index([("title", "text"), ("genres", "text"), ("cast", "text"), ("directors", "text")])
        self.db.movies.create_index([("rating", DESCENDING), ("year", DESCENDING)])
        self.db.movies.create_index([("kind", ASCENDING), ("popularity", DESCENDING)])
        self.db.movies.create_index([("availability", ASCENDING)])
        self.db.users.create_index([("email", ASCENDING)], unique=True)
        self.db.users.create_index([("id", ASCENDING)], unique=True)
        self.db.reviews.create_index([("id", ASCENDING)], unique=True)
        self.db.reviews.create_index([("created_at", DESCENDING)])
        self.db.ratings.create_index([("user_id", ASCENDING), ("movie_id", ASCENDING)], unique=True)
        self.db.watchlists.create_index([("user_id", ASCENDING)], unique=True)
        self.db.user_lists.create_index([("id", ASCENDING)], unique=True)
        self.db.user_lists.create_index([("user_id", ASCENDING), ("updated_at", DESCENDING)])
        self.db.user_lists.create_index([("visibility", ASCENDING), ("likes_count", DESCENDING)])
        self.db.discussions.create_index([("id", ASCENDING)], unique=True)
        self.db.discussions.create_index([("created_at", DESCENDING)])
        self.db.activities.create_index([("created_at", DESCENDING)])
        self.db.poster_cache.create_index([("imdb_id", ASCENDING)], unique=True)

    def _seed_movies(self) -> None:
        for movie in SEED_MOVIES:
            immutable_seed = {key: value for key, value in movie.items() if key != "reviews"}
            self.db.movies.update_one(
                {"id": movie["id"]},
                {"$set": immutable_seed, "$setOnInsert": {"reviews": movie.get("reviews", [])}},
                upsert=True,
            )

    @staticmethod
    def clean_doc(doc: Optional[dict]) -> Optional[dict]:
        if not doc:
            return None
        doc = dict(doc)
        doc.pop("_id", None)
        return doc

    @staticmethod
    def _tokenize(value: str) -> List[str]:
        return [token for token in re.findall(r"[a-z0-9+]+", value.lower()) if token]

    @staticmethod
    def _search_moods(movie: dict) -> List[str]:
        return [mood for mood, score in movie.get("mood_score", {}).items() if float(score) >= 70]

    @staticmethod
    def _title_signature(movie: dict) -> str:
        return " ".join(
            [
                movie.get("title", ""),
                " ".join(movie.get("genres", [])),
                " ".join(movie.get("cast", [])),
                " ".join(movie.get("directors", [])),
                " ".join(movie.get("availability", [])),
                " ".join(Store._search_moods(movie)),
                movie.get("overview", ""),
            ]
        ).lower()

    @staticmethod
    def _movie_rank(movie: dict) -> tuple:
        return (
            float(movie.get("popularity", 0)),
            float(movie.get("rating", 0)),
            int(movie.get("vote_count", 0)),
            int(movie.get("year", 0)),
        )

    @staticmethod
    def _sort_desc(items: List[dict], key) -> List[dict]:
        return sorted(items, key=key, reverse=True)

    @staticmethod
    def _unique(items: List[dict], limit: int) -> List[dict]:
        seen = set()
        unique = []
        for item in items:
            movie_id = item.get("id")
            if not movie_id or movie_id in seen:
                continue
            seen.add(movie_id)
            unique.append(item)
            if len(unique) >= limit:
                break
        return unique

    @staticmethod
    def _public_user_fields(user: Optional[dict]) -> dict:
        if not user:
            return {}
        return {
            "id": user.get("id"),
            "name": user.get("name"),
            "avatar": user.get("avatar") or (user.get("name", "U")[:1].upper()),
        }

    def _watchlist_default(self, user_id: str) -> dict:
        return {
            "user_id": user_id,
            "entries": [],
            "folders": ["Inbox", "Priority"],
            "updated_at": now(),
        }

    def _filter_titles(
        self,
        items: List[dict],
        *,
        genre: Optional[str] = None,
        kind: Optional[str] = None,
        provider: Optional[str] = None,
    ) -> List[dict]:
        data = items
        if kind:
            data = [movie for movie in data if movie.get("kind", "movie") == kind]
        if genre:
            data = [movie for movie in data if genre in movie.get("genres", [])]
        if provider:
            data = [movie for movie in data if provider in movie.get("availability", [])]
        return data

    def _aggregate_titles(
        self,
        *,
        genre: Optional[str] = None,
        kind: Optional[str] = None,
        provider: Optional[str] = None,
    ) -> List[dict]:
        return self._filter_titles(self.aggregate_movies(), genre=genre, kind=kind, provider=provider)

    def movies(
        self,
        limit: int = 24,
        skip: int = 0,
        genre: Optional[str] = None,
        kind: Optional[str] = None,
        provider: Optional[str] = None,
    ) -> List[dict]:
        data = self._sort_desc(
            self._aggregate_titles(genre=genre, kind=kind, provider=provider),
            key=self._movie_rank,
        )
        return data[skip : skip + limit]

    def _recommend_movies(self, items: List[dict], recent_queries: List[str], limit: int) -> List[dict]:
        tokens = self._tokenize(" ".join(recent_queries))
        if not tokens:
            return self._sort_desc(items, key=lambda movie: (movie.get("rating", 0), movie.get("popularity", 0), movie.get("year", 0)))[:limit]

        ranked = []
        for movie in items:
            haystack = self._title_signature(movie)
            score = 0
            for token in tokens:
                if token in movie.get("title", "").lower():
                    score += 10
                if token in haystack:
                    score += 3
            score += float(movie.get("rating", 0)) * 2
            score += float(movie.get("popularity", 0)) / 12
            ranked.append((score, movie))
        ranked.sort(key=lambda entry: (entry[0], entry[1].get("year", 0)), reverse=True)
        return [movie for _, movie in ranked[:limit]]

    def _rank_by_mood(self, items: List[dict], mood: str, limit: int) -> List[dict]:
        ranked = sorted(
            items,
            key=lambda movie: (
                float(movie.get("mood_score", {}).get(mood, 0)),
                float(movie.get("rating", 0)),
                float(movie.get("popularity", 0)),
            ),
            reverse=True,
        )
        return ranked[:limit]

    def discover_sections(self, limit: int = 12, recent_queries: Optional[List[str]] = None) -> dict:
        movies = self._aggregate_titles(kind="movie")
        featured_candidates = self._sort_desc(
            movies,
            key=lambda movie: (
                float(movie.get("rating", 0)) * 4
                + float(movie.get("popularity", 0))
                + min(int(movie.get("year", 0)), datetime.utcnow().year),
                movie.get("vote_count", 0),
            ),
        )
        featured = featured_candidates[0] if featured_candidates else None
        trending_now = self._sort_desc(
            movies,
            key=lambda movie: (movie.get("popularity", 0), movie.get("vote_count", 0), movie.get("year", 0)),
        )
        popular_movies = self._sort_desc(movies, key=lambda movie: (movie.get("vote_count", 0), movie.get("rating", 0)))
        top_rated = self._sort_desc(movies, key=lambda movie: (movie.get("rating", 0), movie.get("vote_count", 0)))
        new_releases = self._sort_desc(
            [movie for movie in movies if movie.get("year", 0) >= 2019],
            key=lambda movie: (movie.get("year", 0), movie.get("rating", 0), movie.get("popularity", 0)),
        )
        hidden_gems = self._sort_desc(
            [movie for movie in movies if movie.get("rating", 0) >= 8 and movie.get("vote_count", 0) <= 900000],
            key=lambda movie: (movie.get("rating", 0), movie.get("popularity", 0), movie.get("year", 0)),
        )
        recommended = self._recommend_movies(movies, recent_queries or [], limit)
        mood_rows = [
            {"label": mood, "items": self._rank_by_mood(movies, mood, 8)}
            for mood in ["Mind-Bending", "Emotional", "Thriller", "Feel Good", "Sci-Fi", "Romance", "Action"]
        ]
        streaming_rows = [
            {"provider": provider, "items": self.movies(limit=8, kind="movie", provider=provider)}
            for provider in ["Netflix", "Prime Video", "Disney+", "Apple TV"]
        ]
        return {
            "featured": featured,
            "rails": {
                "trending_now": self._unique(trending_now, limit),
                "popular_movies": self._unique(popular_movies, limit),
                "top_rated": self._unique(top_rated, limit),
                "new_releases": self._unique(new_releases, limit),
                "hidden_gems": self._unique(hidden_gems, limit),
                "recommended_for_you": self._unique(recommended, limit),
            },
            "moods": mood_rows,
            "streaming": streaming_rows,
            "trending_searches": self.trending_searches(kind="movie"),
        }

    def search_movies(self, query: str, limit: int = 18, kind: Optional[str] = None) -> List[dict]:
        q = query.strip().lower()
        data = self._aggregate_titles(kind=kind)
        if not q:
            return self.movies(limit=limit, kind=kind)

        tokens = self._tokenize(q)
        ranked = []
        for movie in data:
            haystack = self._title_signature(movie)
            title_value = movie.get("title", "").lower()
            score = 0.0
            if q in title_value:
                score += 18
            for token in tokens:
                if token in title_value:
                    score += 8
                if token in haystack:
                    score += 3
            if not score:
                continue
            score += float(movie.get("rating", 0)) * 1.8
            score += float(movie.get("popularity", 0)) / 14
            ranked.append((score, movie))
        ranked.sort(key=lambda entry: (entry[0], entry[1].get("year", 0)), reverse=True)
        return [movie for _, movie in ranked[:limit]]

    def search_autocomplete(self, query: str, limit: int = 8, kind: Optional[str] = None) -> List[dict]:
        if not query.strip():
            items = self.movies(limit=limit, kind=kind)
        else:
            items = self.search_movies(query, limit=max(limit * 2, 10), kind=kind)[:limit]
        return [
            {
                "id": movie["id"],
                "title": movie["title"],
                "year": movie.get("year"),
                "kind": movie.get("kind", "movie"),
                "poster": movie.get("poster"),
                "label": "TV Show" if movie.get("kind") == "series" else "Movie",
            }
            for movie in items
        ]

    def trending_searches(self, kind: Optional[str] = None) -> List[str]:
        if kind == "series":
            return [
                "Prestige thrillers",
                "Time-loop mysteries",
                "Netflix sci-fi series",
                "Apple TV cerebral dramas",
                "Crime shows with tension",
                "Emotionally heavy limited series",
            ]
        return [
            "Christopher Nolan",
            "Mind-Bending sci-fi",
            "Emotional dramas",
            "Netflix thrillers",
            "Apple TV sci-fi",
            "Romance with heartbreak",
        ]

    def search_insights(self, kind: Optional[str] = None) -> dict:
        items = self.movies(limit=8, kind=kind)
        return {
            "trending_searches": self.trending_searches(kind=kind),
            "featured_titles": [
                {
                    "id": movie["id"],
                    "title": movie["title"],
                    "year": movie.get("year"),
                    "kind": movie.get("kind", "movie"),
                    "poster": movie.get("poster"),
                }
                for movie in items[:6]
            ],
        }

    def get_movie(self, movie_id: str) -> Optional[dict]:
        if self.ready:
            return self.clean_doc(self.db.movies.find_one({"id": movie_id}))
        return self.memory_movies.get(movie_id)

    def upsert_movie(self, movie: dict) -> dict:
        if self.ready:
            self.db.movies.update_one({"id": movie["id"]}, {"$set": movie}, upsert=True)
        self.memory_movies[movie["id"]] = movie
        return movie

    def cache_poster(self, imdb_id: str, poster: str) -> None:
        if self.ready and imdb_id and poster:
            self.db.poster_cache.update_one({"imdb_id": imdb_id}, {"$set": {"poster": poster, "updated_at": now()}}, upsert=True)

    def get_cached_poster(self, imdb_id: str) -> Optional[str]:
        if self.ready and imdb_id:
            doc = self.db.poster_cache.find_one({"imdb_id": imdb_id})
            return doc.get("poster") if doc else None
        return None

    def find_user_by_email(self, email: str) -> Optional[dict]:
        if self.ready:
            return self.clean_doc(self.db.users.find_one({"email": email.lower()}))
        return self.memory_users.get(email.lower())

    def find_user_by_id(self, user_id: str) -> Optional[dict]:
        if self.ready:
            return self.clean_doc(self.db.users.find_one({"id": user_id}))
        return next((u for u in self.memory_users.values() if u["id"] == user_id), None)

    def create_user(self, user: dict) -> dict:
        user = {
            **user,
            "email": user["email"].lower(),
            "bio": user.get("bio", ""),
            "followers": [],
            "following": [],
            "created_at": user.get("created_at", now()),
        }
        if self.ready:
            self.db.users.insert_one(user)
        self.memory_users[user["email"]] = user
        self.memory_watchlists[user["id"]] = self._watchlist_default(user["id"])
        return user

    def update_user_profile(self, user_id: str, payload: dict) -> Optional[dict]:
        user = self.find_user_by_id(user_id)
        if not user:
            return None
        user.update({key: value for key, value in payload.items() if value is not None})
        if self.ready:
            self.db.users.update_one({"id": user_id}, {"$set": payload})
        self.memory_users[user["email"]] = user
        return user

    def toggle_follow(self, user_id: str, target_user_id: str) -> Optional[dict]:
        if user_id == target_user_id:
            return None
        user = self.find_user_by_id(user_id)
        target = self.find_user_by_id(target_user_id)
        if not user or not target:
            return None
        following = list(user.get("following", []))
        followers = list(target.get("followers", []))
        is_following = target_user_id in following
        if is_following:
            following = [item for item in following if item != target_user_id]
            followers = [item for item in followers if item != user_id]
        else:
            following.append(target_user_id)
            followers.append(user_id)
            self.record_activity(user_id, "followed_user", f"followed {target['name']}", metadata={"target_user_id": target_user_id}, visibility="followers")
        self.update_user_profile(user_id, {"following": following})
        self.update_user_profile(target_user_id, {"followers": followers})
        return {"following": not is_following}

    def save_rating(self, rating: dict) -> dict:
        existing = next((entry for entry in self.memory_ratings if entry["user_id"] == rating["user_id"] and entry["movie_id"] == rating["movie_id"]), None)
        if existing:
            existing.update(rating)
        else:
            self.memory_ratings.append(rating)
        if self.ready:
            self.db.ratings.update_one({"user_id": rating["user_id"], "movie_id": rating["movie_id"]}, {"$set": rating}, upsert=True)
        self.record_activity(rating["user_id"], "rated_movie", f"rated {self.get_movie(rating['movie_id']).get('title', 'a movie')}", movie_id=rating["movie_id"], metadata={"rating": rating["rating"]})
        return rating

    def user_ratings(self, user_id: str) -> List[dict]:
        if self.ready:
            return [self.clean_doc(doc) for doc in self.db.ratings.find({"user_id": user_id}).sort("created_at", DESCENDING)]
        return [entry for entry in self.memory_ratings if entry["user_id"] == user_id]

    def save_review(self, review: dict) -> dict:
        review = {
            **review,
            "comments": review.get("comments", []),
            "likes": review.get("likes", []),
            "likes_count": len(review.get("likes", [])),
        }
        if self.ready:
            self.db.reviews.insert_one(review)
            self.db.movies.update_one(
                {"id": review["movie_id"]},
                {"$push": {"reviews": {"$each": [review], "$position": 0, "$slice": 8}}},
            )
        self.memory_reviews[review["id"]] = review
        movie = self.memory_movies.get(review["movie_id"])
        if movie:
            movie.setdefault("reviews", [])
            movie["reviews"] = [review, *[item for item in movie["reviews"] if item.get("id") != review["id"]]][:8]
        self.record_activity(review["user_id"], "reviewed_movie", f"reviewed {review['movie_title']}", movie_id=review["movie_id"], metadata={"review_id": review["id"]})
        return review

    def get_review(self, review_id: str) -> Optional[dict]:
        if self.ready:
            return self.clean_doc(self.db.reviews.find_one({"id": review_id}))
        return self.memory_reviews.get(review_id)

    def update_review(self, review: dict) -> dict:
        if self.ready:
            self.db.reviews.update_one({"id": review["id"]}, {"$set": review}, upsert=True)
            self.db.movies.update_one({"id": review["movie_id"], "reviews.id": review["id"]}, {"$set": {"reviews.$": review}})
        self.memory_reviews[review["id"]] = review
        movie = self.memory_movies.get(review["movie_id"])
        if movie:
            movie["reviews"] = [review if item.get("id") == review["id"] else item for item in movie.get("reviews", [])]
        return review

    def toggle_review_like(self, review_id: str, user: dict) -> Optional[dict]:
        review = self.get_review(review_id)
        if not review:
            return None
        likes = list(review.get("likes", []))
        if user["id"] in likes:
            likes = [item for item in likes if item != user["id"]]
        else:
            likes.append(user["id"])
            self.record_activity(user["id"], "liked_review", f"liked a review for {review['movie_title']}", movie_id=review["movie_id"], metadata={"review_id": review_id})
        review["likes"] = likes
        review["likes_count"] = len(likes)
        return self.update_review(review)

    def add_review_comment(self, review_id: str, user: dict, content: str) -> Optional[dict]:
        review = self.get_review(review_id)
        if not review:
            return None
        comment = {
            "id": make_id("cmt"),
            "user_id": user["id"],
            "user_name": user["name"],
            "content": content,
            "created_at": now(),
        }
        review.setdefault("comments", []).append(comment)
        self.update_review(review)
        self.record_activity(user["id"], "commented_review", f"commented on a review for {review['movie_title']}", movie_id=review["movie_id"], metadata={"review_id": review_id})
        return comment

    def recent_reviews(self, limit: int = 30) -> List[dict]:
        if self.ready:
            return [self.clean_doc(doc) for doc in self.db.reviews.find({}).sort("created_at", DESCENDING).limit(limit)]
        if self.memory_reviews:
            return sorted(self.memory_reviews.values(), key=lambda item: item.get("created_at", now()), reverse=True)[:limit]
        reviews = []
        for movie in self.memory_movies.values():
            for index, review in enumerate(movie.get("reviews", [])):
                reviews.append({
                    **review,
                    "id": review.get("id", f"{movie['id']}-{index}"),
                    "movie_id": movie["id"],
                    "movie_title": movie["title"],
                    "created_at": review.get("created_at", now()),
                    "comments": review.get("comments", []),
                    "likes": review.get("likes", []),
                    "likes_count": len(review.get("likes", [])),
                })
        return sorted(reviews, key=lambda item: item["created_at"], reverse=True)[:limit]

    def get_watchlist(self, user_id: str) -> dict:
        if self.ready:
            doc = self.clean_doc(self.db.watchlists.find_one({"user_id": user_id}))
            if doc:
                return doc
        return self.memory_watchlists.setdefault(user_id, self._watchlist_default(user_id))

    def save_watchlist(self, payload: dict) -> dict:
        payload = {**payload, "updated_at": now()}
        if self.ready:
            self.db.watchlists.update_one({"user_id": payload["user_id"]}, {"$set": payload}, upsert=True)
        self.memory_watchlists[payload["user_id"]] = payload
        return payload

    def update_watchlist_entry(self, user_id: str, payload: dict) -> dict:
        current = self.get_watchlist(user_id)
        entries = [entry for entry in current.get("entries", []) if entry["movie_id"] != payload["movie_id"]]
        movie = self.get_movie(payload["movie_id"])
        entry = {
            "id": make_id("wle"),
            "movie_id": payload["movie_id"],
            "status": payload.get("status", "watchlist"),
            "watched": bool(payload.get("watched", False) or payload.get("status") == "watched"),
            "priority": int(payload.get("priority", 3)),
            "folder": payload.get("folder") or "Inbox",
            "tags": list(dict.fromkeys(payload.get("tags", []))),
            "list_ids": payload.get("list_ids", []),
            "added_at": now(),
            "updated_at": now(),
            "movie": {
                "id": movie["id"],
                "title": movie["title"],
                "poster": movie.get("poster"),
                "rating": movie.get("rating"),
                "year": movie.get("year"),
                "genres": movie.get("genres", []),
                "runtime": movie.get("runtime", 0),
            } if movie else {"id": payload["movie_id"]},
        }
        entries.insert(0, entry)
        folders = sorted(set([item.get("folder", "Inbox") for item in entries] + current.get("folders", ["Inbox", "Priority"])))
        saved = self.save_watchlist({"user_id": user_id, "entries": entries, "folders": folders})
        action = "watched_movie" if entry["watched"] else "saved_movie"
        if movie:
            self.record_activity(user_id, action, f"{'watched' if entry['watched'] else 'saved'} {movie['title']}", movie_id=movie["id"], metadata={"status": entry["status"], "folder": entry["folder"]})
        return saved

    def remove_watchlist_entry(self, user_id: str, movie_id: str) -> dict:
        current = self.get_watchlist(user_id)
        entries = [entry for entry in current.get("entries", []) if entry["movie_id"] != movie_id]
        folders = sorted(set([item.get("folder", "Inbox") for item in entries] + ["Inbox", "Priority"]))
        return self.save_watchlist({"user_id": user_id, "entries": entries, "folders": folders})

    def watchlist_view(self, user_id: str) -> dict:
        current = self.get_watchlist(user_id)
        entries = []
        for entry in current.get("entries", []):
            movie = self.get_movie(entry["movie_id"])
            entries.append({
                **entry,
                "movie": movie or entry.get("movie"),
            })
        list_lookup = {item["id"]: item for item in self.user_lists(user_id, include_private=True)}
        tags = sorted({tag for entry in entries for tag in entry.get("tags", [])})
        return {
            "entries": entries,
            "folders": current.get("folders", ["Inbox", "Priority"]),
            "tags": tags,
            "lists": list(list_lookup.values()),
        }

    def create_list(self, user: dict, payload: dict) -> dict:
        list_doc = {
            "id": make_id("lst"),
            "user_id": user["id"],
            "user_name": user["name"],
            "name": payload["name"],
            "description": payload.get("description", ""),
            "visibility": payload.get("visibility", "private"),
            "tags": payload.get("tags", []),
            "movie_ids": [movie_id for movie_id in payload.get("movie_ids", []) if self.get_movie(movie_id)],
            "likes": [],
            "likes_count": 0,
            "created_at": now(),
            "updated_at": now(),
        }
        if self.ready:
            self.db.user_lists.insert_one(list_doc)
        self.memory_lists[list_doc["id"]] = list_doc
        self.record_activity(user["id"], "created_list", f"created the list {list_doc['name']}", metadata={"list_id": list_doc["id"]})
        return list_doc

    def get_list(self, list_id: str) -> Optional[dict]:
        if self.ready:
            return self.clean_doc(self.db.user_lists.find_one({"id": list_id}))
        return self.memory_lists.get(list_id)

    def update_list(self, list_id: str, payload: dict) -> Optional[dict]:
        list_doc = self.get_list(list_id)
        if not list_doc:
            return None
        list_doc.update({key: value for key, value in payload.items() if value is not None})
        list_doc["updated_at"] = now()
        if self.ready:
            self.db.user_lists.update_one({"id": list_id}, {"$set": list_doc}, upsert=True)
        self.memory_lists[list_id] = list_doc
        return list_doc

    def add_movie_to_list(self, list_id: str, movie_id: str) -> Optional[dict]:
        list_doc = self.get_list(list_id)
        if not list_doc or not self.get_movie(movie_id):
            return None
        movie_ids = [item for item in list_doc.get("movie_ids", []) if item != movie_id]
        movie_ids.append(movie_id)
        return self.update_list(list_id, {"movie_ids": movie_ids})

    def remove_movie_from_list(self, list_id: str, movie_id: str) -> Optional[dict]:
        list_doc = self.get_list(list_id)
        if not list_doc:
            return None
        movie_ids = [item for item in list_doc.get("movie_ids", []) if item != movie_id]
        return self.update_list(list_id, {"movie_ids": movie_ids})

    def toggle_list_like(self, list_id: str, user: dict) -> Optional[dict]:
        list_doc = self.get_list(list_id)
        if not list_doc:
            return None
        likes = list(list_doc.get("likes", []))
        if user["id"] in likes:
            likes = [item for item in likes if item != user["id"]]
        else:
            likes.append(user["id"])
            self.record_activity(user["id"], "liked_list", f"liked the list {list_doc['name']}", metadata={"list_id": list_id})
        return self.update_list(list_id, {"likes": likes, "likes_count": len(likes)})

    def user_lists(self, user_id: str, include_private: bool = False) -> List[dict]:
        if self.ready:
            query = {"user_id": user_id}
            if not include_private:
                query["visibility"] = "public"
            docs = self.db.user_lists.find(query).sort("updated_at", DESCENDING)
            return [self.clean_doc(doc) for doc in docs]
        lists = [item for item in self.memory_lists.values() if item["user_id"] == user_id and (include_private or item.get("visibility") == "public")]
        return sorted(lists, key=lambda item: item.get("updated_at", now()), reverse=True)

    def popular_lists(self, limit: int = 8) -> List[dict]:
        if self.ready:
            docs = self.db.user_lists.find({"visibility": "public"}).sort([("likes_count", DESCENDING), ("updated_at", DESCENDING)]).limit(limit)
            return [self.clean_doc(doc) for doc in docs]
        lists = [item for item in self.memory_lists.values() if item.get("visibility") == "public"]
        return sorted(lists, key=lambda item: (item.get("likes_count", 0), item.get("updated_at", now())), reverse=True)[:limit]

    def create_discussion(self, user: dict, payload: dict) -> dict:
        discussion = {
            "id": make_id("dsc"),
            "user_id": user["id"],
            "user_name": user["name"],
            "title": payload["title"],
            "content": payload["content"],
            "movie_id": payload.get("movie_id"),
            "tags": payload.get("tags", []),
            "comments": [],
            "likes": [],
            "likes_count": 0,
            "created_at": now(),
            "updated_at": now(),
        }
        if self.ready:
            self.db.discussions.insert_one(discussion)
        self.memory_discussions[discussion["id"]] = discussion
        self.record_activity(user["id"], "started_discussion", f"started the discussion {discussion['title']}", movie_id=discussion.get("movie_id"), metadata={"discussion_id": discussion["id"]})
        return discussion

    def get_discussion(self, discussion_id: str) -> Optional[dict]:
        if self.ready:
            return self.clean_doc(self.db.discussions.find_one({"id": discussion_id}))
        return self.memory_discussions.get(discussion_id)

    def update_discussion(self, discussion: dict) -> dict:
        discussion["updated_at"] = now()
        if self.ready:
            self.db.discussions.update_one({"id": discussion["id"]}, {"$set": discussion}, upsert=True)
        self.memory_discussions[discussion["id"]] = discussion
        return discussion

    def toggle_discussion_like(self, discussion_id: str, user: dict) -> Optional[dict]:
        discussion = self.get_discussion(discussion_id)
        if not discussion:
            return None
        likes = list(discussion.get("likes", []))
        if user["id"] in likes:
            likes = [item for item in likes if item != user["id"]]
        else:
            likes.append(user["id"])
            self.record_activity(user["id"], "liked_discussion", f"liked the discussion {discussion['title']}", movie_id=discussion.get("movie_id"), metadata={"discussion_id": discussion_id})
        discussion["likes"] = likes
        discussion["likes_count"] = len(likes)
        return self.update_discussion(discussion)

    def add_discussion_comment(self, discussion_id: str, user: dict, content: str) -> Optional[dict]:
        discussion = self.get_discussion(discussion_id)
        if not discussion:
            return None
        comment = {
            "id": make_id("cmt"),
            "user_id": user["id"],
            "user_name": user["name"],
            "content": content,
            "created_at": now(),
        }
        discussion.setdefault("comments", []).append(comment)
        self.update_discussion(discussion)
        self.record_activity(user["id"], "commented_discussion", f"commented on {discussion['title']}", movie_id=discussion.get("movie_id"), metadata={"discussion_id": discussion_id})
        return comment

    def discussions(self, limit: int = 12) -> List[dict]:
        if self.ready:
            docs = self.db.discussions.find({}).sort([("likes_count", DESCENDING), ("updated_at", DESCENDING)]).limit(limit)
            return [self.clean_doc(doc) for doc in docs]
        return sorted(self.memory_discussions.values(), key=lambda item: (item.get("likes_count", 0), item.get("updated_at", now())), reverse=True)[:limit]

    def record_activity(
        self,
        user_id: str,
        activity_type: str,
        message: str,
        *,
        movie_id: Optional[str] = None,
        metadata: Optional[dict] = None,
        visibility: str = "public",
    ) -> dict:
        user = self.find_user_by_id(user_id)
        activity = {
            "id": make_id("act"),
            "user_id": user_id,
            "user_name": user.get("name", "Cinephile") if user else "Cinephile",
            "user_avatar": user.get("avatar", "C") if user else "C",
            "type": activity_type,
            "message": message,
            "movie_id": movie_id,
            "metadata": metadata or {},
            "visibility": visibility,
            "created_at": now(),
        }
        if self.ready:
            self.db.activities.insert_one(activity)
        self.memory_activities.insert(0, activity)
        return activity

    def activity_feed(self, limit: int = 40) -> List[dict]:
        if self.ready:
            return [self.clean_doc(doc) for doc in self.db.activities.find({"visibility": {"$in": ["public", "followers"]}}).sort("created_at", DESCENDING).limit(limit)]
        return self.memory_activities[:limit]

    def trending_reviews(self, limit: int = 8) -> List[dict]:
        reviews = self.recent_reviews(limit=120)
        return sorted(reviews, key=lambda item: (item.get("likes_count", 0), item.get("rating", 0), item.get("created_at", now())), reverse=True)[:limit]

    def community_overview(self) -> dict:
        recent = self.recent_reviews(limit=24)
        reviewers = {}
        for review in recent:
            key = review.get("user_name", "Cinephile")
            if key not in reviewers:
                reviewers[key] = {"name": key, "reviews": 0, "avg": 0}
            reviewers[key]["reviews"] += 1
            reviewers[key]["avg"] += review.get("rating", 0)
        popular_reviewers = [
            {**item, "avg": round(item["avg"] / max(item["reviews"], 1), 1)}
            for item in reviewers.values()
        ]
        return {
            "reviews": recent,
            "trending_reviews": self.trending_reviews(limit=8),
            "popular_lists": self.popular_lists(limit=8),
            "discussions": self.discussions(limit=8),
            "reviewers": sorted(popular_reviewers, key=lambda item: item["reviews"], reverse=True)[:8],
            "activity_feed": self.activity_feed(limit=40),
        }

    def profile_summary(self, user_id: str, viewer_id: Optional[str] = None) -> Optional[dict]:
        user = self.find_user_by_id(user_id)
        if not user:
            return None
        watchlist = self.watchlist_view(user_id)
        reviews = [review for review in self.recent_reviews(limit=200) if review.get("user_id") == user_id]
        ratings = self.user_ratings(user_id)
        lists = self.user_lists(user_id, include_private=viewer_id == user_id)
        watched_movies = [entry["movie"] for entry in watchlist["entries"] if entry.get("watched") and entry.get("movie")]
        genre_counter = Counter(genre for movie in watched_movies for genre in movie.get("genres", []))
        director_counter = Counter(director for movie in watched_movies for director in self.get_movie(movie["id"]).get("directors", []) if self.get_movie(movie["id"]))
        actor_counter = Counter(actor for movie in watched_movies for actor in self.get_movie(movie["id"]).get("cast", [])[:6] if self.get_movie(movie["id"]))
        watch_time = sum(int(movie.get("runtime", 0)) for movie in watched_movies)
        average_rating = round(sum(float(item.get("rating", 0)) for item in ratings) / max(len(ratings), 1), 1) if ratings else 0
        favorite_genre = genre_counter.most_common(1)[0][0] if genre_counter else "No watch history yet"
        return {
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"] if viewer_id == user_id else None,
                "avatar": user.get("avatar"),
                "bio": user.get("bio", ""),
                "followers_count": len(user.get("followers", [])),
                "following_count": len(user.get("following", [])),
                "is_following": bool(viewer_id and viewer_id in user.get("followers", [])),
            },
            "favorites": {
                "genres": [name for name, _ in genre_counter.most_common(6)],
                "directors": [name for name, _ in director_counter.most_common(6)],
                "actors": [name for name, _ in actor_counter.most_common(6)],
            },
            "reviews": reviews,
            "lists": lists,
            "watch_history": watched_movies[:24],
            "followers": [self._public_user_fields(self.find_user_by_id(item)) for item in user.get("followers", [])[:16]],
            "following": [self._public_user_fields(self.find_user_by_id(item)) for item in user.get("following", [])[:16]],
            "analytics": {
                "movies_watched": len(watched_movies),
                "average_rating": average_rating,
                "favorite_genre": favorite_genre,
                "watch_time": watch_time,
            },
            "watchlist": watchlist,
        }

    def analytics_overview(self, user_id: str) -> dict:
        profile = self.profile_summary(user_id, viewer_id=user_id)
        if not profile:
            return {"movies_watched": 0, "average_rating": 0, "favorite_genre": "No data", "watch_time": 0}
        return profile["analytics"]

    def aggregate_movies(self) -> List[dict]:
        if self.ready:
            return [self.clean_doc(doc) for doc in self.db.movies.find({})]
        return list(self.memory_movies.values())


store = Store()
