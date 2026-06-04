from fastapi import APIRouter, Depends, HTTPException, status

from database.db import store
from models.schemas import UserCreate, UserLogin
from utils.security import create_access_token, current_user, hash_password, make_id, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


def public_user(user: dict) -> dict:
    data = dict(user)
    data.pop("password_hash", None)
    return data


@router.post("/signup")
def signup(payload: UserCreate):
    if store.find_user_by_email(payload.email):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")
    user = {
        "id": make_id("usr"),
        "name": payload.name,
        "email": payload.email.lower(),
        "password_hash": hash_password(payload.password),
        "avatar": payload.name[:1].upper(),
    }
    store.create_user(user)
    return {"token": create_access_token(user["id"]), "user": public_user(user)}


@router.post("/login")
def login(payload: UserLogin):
    user = store.find_user_by_email(payload.email)
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    return {"token": create_access_token(user["id"]), "user": public_user(user)}


@router.get("/me")
def me(user: dict = Depends(current_user)):
    profile = store.profile_summary(user["id"], viewer_id=user["id"])
    return {"user": public_user(user), "profile": profile}
