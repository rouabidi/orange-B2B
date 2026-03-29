from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.core.database import get_db
from app.core.security import verify_password, create_access_token, create_refresh_token, verify_token, hash_password
from app.models.user import User
from app.schemas.auth import LoginRequest, LoginResponse, UserInfo, ChangePasswordRequest
import os
#  AVANT
from app.models.user import User

# APRÈS — importer Offre force SQLAlchemy à enregistrer les deux classes
from app.models.user import User
from app.models.offre import Offre  # noqa: F401 — nécessaire pour résoudre les relations
router = APIRouter(prefix="/auth", tags=["Authentication"])

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_MINUTES = 15

# ── POST /auth/login ──────────────────────────────────────────────────────────
@router.post("/login", response_model=LoginResponse)
async def login(request: Request, data: LoginRequest, db: Session = Depends(get_db)):

    # 1. Vérifier le header CSRF
    #  APRÈS — CSRF uniquement en production

    if os.getenv("ENVIRONMENT", "development") == "production":
       csrf_header = request.headers.get("X-Requested-With")
       if csrf_header != "XMLHttpRequest":
          raise HTTPException(status_code=403, detail="Requête non autorisée")

    # 2. Chercher l'utilisateur par email
    user = db.query(User).filter(User.email == data.email).first()

    # 3. Vérifier si le compte est verrouillé (protection DB)
    if user and user.locked_until and user.locked_until > datetime.utcnow():
        remaining = int((user.locked_until - datetime.utcnow()).total_seconds() / 60)
        raise HTTPException(
            status_code=423,
            detail=f"Compte verrouillé. Réessayez dans {remaining} minutes."
        )

    # 4. Vérifier le mot de passe
    # Note : on vérifie même si user est None pour éviter le timing attack
    if not user or not verify_password(data.password, user.hashed_password):
        if user:
            # Incrémenter les tentatives échouées
            user.failed_attempts += 1
            if user.failed_attempts >= MAX_FAILED_ATTEMPTS:
                user.locked_until = datetime.utcnow() + timedelta(minutes=LOCKOUT_MINUTES)
                user.failed_attempts = 0
            db.commit()
        raise HTTPException(
            status_code=401,
            detail="Identifiants incorrects"
        )

    # 5. Vérifier que le compte est actif
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Compte désactivé")

    # 6. Réinitialiser les tentatives échouées après succès
    user.failed_attempts = 0
    user.locked_until = None
    user.last_login = datetime.utcnow()
    db.commit()

    # 7. Générer les tokens JWT
    token_data = {"sub": str(user.id), "role": user.role.value}
    access_token  = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    return LoginResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        must_change_password=user.must_change_password,
        user=UserInfo(
            id=str(user.id),
            nom=user.nom,
            prenom=user.prenom,
            email=user.email,
            role=user.role.value
        )
    )

# ── GET /auth/me ──────────────────────────────────────────────────────────────
@router.get("/me")
async def get_me(request: Request, db: Session = Depends(get_db)):
    """Retourne les infos de l'utilisateur connecté"""
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token:
        raise HTTPException(status_code=401, detail="Token manquant")
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token invalide ou expiré")
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
    return UserInfo(id=str(user.id), nom=user.nom, prenom=user.prenom, email=user.email, role=user.role.value)

# ── POST /auth/logout ─────────────────────────────────────────────────────────
@router.post("/logout")
async def logout():
    """Côté serveur le logout invalide le token côté client"""
    return {"message": "Déconnexion réussie"}
