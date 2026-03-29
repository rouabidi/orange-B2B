from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# ── 1. Charger les variables d'environnement EN PREMIER ──────────────────────
load_dotenv()

# ── 2. Importer la base de données ───────────────────────────────────────────
from app.core.database import engine, Base

# ── 3. Importer TOUS les modèles (ordre important : user avant offre) ─────────
from app.models.user import User    # noqa: F401
from app.models.offre import Offre  # noqa: F401

# ── 4. Importer les routers APRÈS les modèles ────────────────────────────────
#
from app.api import auth, users
# ── 5. Créer les tables si elles n'existent pas ──────────────────────────────
Base.metadata.create_all(bind=engine)

# ── 6. Créer l'application FastAPI ───────────────────────────────────────────
app = FastAPI(
    title=os.getenv("APP_NAME", "B2bPlatform"),
    description="Plateforme IA-assistée pour la génération d'offres B2B — Orange",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ── 7. Middleware CORS ────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── 8. Inclure les routers ────────────────────────────────────────────────────
app.include_router(auth.router,  prefix="/api")
app.include_router(users.router, prefix="/api")
# ── 9. Routes utilitaires ─────────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "Bienvenue sur Orange B2B Platform API",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/db-test")
def db_test():
    try:
        with engine.connect() as connection:
            return {
                "database": "connected ",
                "db_name": "orange_b2b"
            }
    except Exception as e:
        return {
            "database": "error ",
            "detail": str(e)
        }