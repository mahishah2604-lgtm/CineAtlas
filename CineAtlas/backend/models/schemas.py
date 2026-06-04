from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, EmailStr, Field


class Movie(BaseModel):
    id: str
    imdb_id: Optional[str] = None
    kind: str = "movie"
    title: str
    poster: str
    backdrop: str
    rating: float = 0
    genres: List[str] = Field(default_factory=list)
    year: int = 0
    runtime: int = 0
    cast: List[str] = Field(default_factory=list)
    directors: List[str] = Field(default_factory=list)
    quotes: List[str] = Field(default_factory=list)
    reviews: List[dict] = Field(default_factory=list)
    related_movies: List[str] = Field(default_factory=list)
    overview: str = ""
    trailer: str = ""
    availability: List[str] = Field(default_factory=list)
    mood_score: dict = Field(default_factory=dict)
    popularity: int = 0
    vote_count: int = 0
    metascore: int = 0
    revenue: int = 0


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    bio: str = Field(default="", max_length=280)
    avatar: str = Field(default="", max_length=120)


class ReviewCreate(BaseModel):
    movie_id: str
    content: str = Field(min_length=3, max_length=1200)
    rating: float = Field(ge=0, le=10)
    spoiler: bool = False


class RatingCreate(BaseModel):
    movie_id: str
    rating: float = Field(ge=0, le=10)


class WatchlistUpdate(BaseModel):
    movie_id: str
    status: str = Field(pattern="^(watchlist|favorite|watched)$")


class WatchlistEntryUpdate(BaseModel):
    movie_id: str
    status: Literal["watchlist", "favorite", "watched"] = "watchlist"
    watched: bool = False
    priority: int = Field(default=3, ge=1, le=5)
    folder: str = Field(default="Inbox", max_length=60)
    tags: List[str] = Field(default_factory=list, max_length=8)
    list_ids: List[str] = Field(default_factory=list)


class ListCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    description: str = Field(default="", max_length=300)
    visibility: Literal["private", "public"] = "private"
    tags: List[str] = Field(default_factory=list, max_length=8)
    movie_ids: List[str] = Field(default_factory=list)


class ListUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=80)
    description: Optional[str] = Field(default=None, max_length=300)
    visibility: Optional[Literal["private", "public"]] = None
    tags: Optional[List[str]] = Field(default=None, max_length=8)


class CommentCreate(BaseModel):
    content: str = Field(min_length=1, max_length=500)


class DiscussionCreate(BaseModel):
    title: str = Field(min_length=3, max_length=120)
    content: str = Field(min_length=3, max_length=1200)
    movie_id: Optional[str] = None
    tags: List[str] = Field(default_factory=list, max_length=8)


class Review(BaseModel):
    id: str
    movie_id: str
    movie_title: str
    user_name: str
    content: str
    rating: float
    spoiler: bool = False
    created_at: datetime
