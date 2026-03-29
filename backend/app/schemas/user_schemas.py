from pydantic import BaseModel, EmailStr
from typing import Optional
from uuid import UUID
from datetime import datetime
from app.models.user import UserRole


# ── Schéma de création d'un utilisateur (POST /users) ────────────────────────
class UserCreate(BaseModel):
    nom: str
    prenom: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.COMMERCIAL
    direction: Optional[str] = None
    agence: Optional[str] = None
    telephone: Optional[str] = None


# ── Schéma de mise à jour (PUT /users/{id}) ───────────────────────────────────
class UserUpdate(BaseModel):
    nom: Optional[str] = None
    prenom: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    direction: Optional[str] = None
    agence: Optional[str] = None
    telephone: Optional[str] = None


# ── Schéma de réponse (ce qu'on renvoie au frontend) ─────────────────────────
class UserResponse(BaseModel):
    id: UUID
    nom: str
    prenom: str
    email: str
    role: str
    is_active: bool
    direction: Optional[str] = None
    agence: Optional[str] = None
    telephone: Optional[str] = None
    created_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True


# ── Schéma liste paginée ──────────────────────────────────────────────────────
class UserListResponse(BaseModel):
    users: list[UserResponse]
    total: int