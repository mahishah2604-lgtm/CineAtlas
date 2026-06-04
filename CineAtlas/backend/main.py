import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.db import store
from routes import analytics, auth, community, movies, profile

load_dotenv()

app = FastAPI(title="CineAtlas API", version="1.0.0")

origins = [
    os.getenv("FRONTEND_ORIGIN", "http://localhost:5173"),
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(movies.router)
app.include_router(analytics.router)
app.include_router(community.router)
app.include_router(profile.router)


@app.get("/")
def root():
    return {"name": "CineAtlas", "status": "online", "database": "mongodb" if store.ready else "memory-fallback"}


@app.get("/health")
def health():
    return {"ok": True, "database": "mongodb" if store.ready else "memory-fallback"}
