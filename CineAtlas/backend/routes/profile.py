from fastapi import APIRouter, Depends, HTTPException

from database.db import store
from models.schemas import UserProfileUpdate
from utils.security import current_user, current_user_optional

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("/me")
def my_profile(user: dict = Depends(current_user)):
    profile = store.profile_summary(user["id"], viewer_id=user["id"])
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.patch("/me")
def update_profile(payload: UserProfileUpdate, user: dict = Depends(current_user)):
    updated = store.update_user_profile(user["id"], payload.model_dump(exclude_none=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Profile not found")
    return store.profile_summary(user["id"], viewer_id=user["id"])


@router.get("/{user_id}")
def profile_details(user_id: str, user: dict | None = Depends(current_user_optional)):
    viewer_id = user["id"] if user else None
    profile = store.profile_summary(user_id, viewer_id=viewer_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.post("/{user_id}/follow")
def toggle_follow(user_id: str, user: dict = Depends(current_user)):
    result = store.toggle_follow(user["id"], user_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Unable to follow this user")
    return result
