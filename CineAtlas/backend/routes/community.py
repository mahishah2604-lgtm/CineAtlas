from fastapi import APIRouter, Depends, HTTPException, Query

from database.db import store
from models.schemas import CommentCreate, DiscussionCreate, ListCreate, ListUpdate
from utils.security import current_user

router = APIRouter(prefix="/community", tags=["community"])


def hydrate_list(list_doc: dict) -> dict:
    movies = [store.get_movie(movie_id) for movie_id in list_doc.get("movie_ids", [])]
    return {
        **list_doc,
        "movies": [movie for movie in movies if movie],
    }


@router.get("/overview")
def overview():
    data = store.community_overview()
    return {
        **data,
        "popular_lists": [hydrate_list(item) for item in data.get("popular_lists", [])],
    }


@router.get("/feed")
def feed(limit: int = Query(40, ge=1, le=100)):
    return {"items": store.activity_feed(limit=limit)}


@router.get("/reviews")
def reviews(limit: int = Query(40, ge=1, le=100)):
    return {"items": store.recent_reviews(limit=limit)}


@router.post("/reviews/{review_id}/like")
def like_review(review_id: str, user: dict = Depends(current_user)):
    review = store.toggle_review_like(review_id, user)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    return review


@router.post("/reviews/{review_id}/comments")
def review_comment(review_id: str, payload: CommentCreate, user: dict = Depends(current_user)):
    comment = store.add_review_comment(review_id, user, payload.content)
    if not comment:
        raise HTTPException(status_code=404, detail="Review not found")
    return comment


@router.get("/discussions")
def discussions(limit: int = Query(16, ge=1, le=50)):
    return {"items": store.discussions(limit=limit)}


@router.post("/discussions")
def create_discussion(payload: DiscussionCreate, user: dict = Depends(current_user)):
    if payload.movie_id and not store.get_movie(payload.movie_id):
        raise HTTPException(status_code=404, detail="Movie not found")
    return store.create_discussion(user, payload.model_dump())


@router.post("/discussions/{discussion_id}/like")
def like_discussion(discussion_id: str, user: dict = Depends(current_user)):
    discussion = store.toggle_discussion_like(discussion_id, user)
    if not discussion:
        raise HTTPException(status_code=404, detail="Discussion not found")
    return discussion


@router.post("/discussions/{discussion_id}/comments")
def discussion_comment(discussion_id: str, payload: CommentCreate, user: dict = Depends(current_user)):
    comment = store.add_discussion_comment(discussion_id, user, payload.content)
    if not comment:
        raise HTTPException(status_code=404, detail="Discussion not found")
    return comment


@router.get("/lists")
def lists(limit: int = Query(20, ge=1, le=50)):
    items = [hydrate_list(item) for item in store.popular_lists(limit=limit)]
    return {"items": items}


@router.post("/lists")
def create_list(payload: ListCreate, user: dict = Depends(current_user)):
    invalid = [movie_id for movie_id in payload.movie_ids if not store.get_movie(movie_id)]
    if invalid:
        raise HTTPException(status_code=404, detail=f"Unknown movie ids: {', '.join(invalid)}")
    return hydrate_list(store.create_list(user, payload.model_dump()))


@router.patch("/lists/{list_id}")
def update_list(list_id: str, payload: ListUpdate, user: dict = Depends(current_user)):
    list_doc = store.get_list(list_id)
    if not list_doc:
        raise HTTPException(status_code=404, detail="List not found")
    if list_doc["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="You can only edit your own lists")
    updated = store.update_list(list_id, payload.model_dump(exclude_none=True))
    return hydrate_list(updated)


@router.post("/lists/{list_id}/like")
def like_list(list_id: str, user: dict = Depends(current_user)):
    list_doc = store.toggle_list_like(list_id, user)
    if not list_doc:
        raise HTTPException(status_code=404, detail="List not found")
    return hydrate_list(list_doc)


@router.post("/lists/{list_id}/movies/{movie_id}")
def add_movie_to_list(list_id: str, movie_id: str, user: dict = Depends(current_user)):
    list_doc = store.get_list(list_id)
    if not list_doc:
        raise HTTPException(status_code=404, detail="List not found")
    if list_doc["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="You can only edit your own lists")
    updated = store.add_movie_to_list(list_id, movie_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Movie not found")
    return hydrate_list(updated)


@router.delete("/lists/{list_id}/movies/{movie_id}")
def remove_movie_from_list(list_id: str, movie_id: str, user: dict = Depends(current_user)):
    list_doc = store.get_list(list_id)
    if not list_doc:
        raise HTTPException(status_code=404, detail="List not found")
    if list_doc["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="You can only edit your own lists")
    updated = store.remove_movie_from_list(list_id, movie_id)
    return hydrate_list(updated)
