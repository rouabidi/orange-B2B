from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from datetime import datetime
import re

# ── Schéma de login ───────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: EmailStr           # Pydantic valide automatiquement le format email
    password: str
    csrf_token: Optional[str] = None  # Token CSRF envoyé par le frontend

    @field_validator("password")
    @classmethod
    def password_not_empty(cls, v):
        if not v or len(v.strip()) == 0:
            raise ValueError("Le mot de passe ne peut pas être vide")
        if len(v) > 128:
            raise ValueError("Mot de passe trop long")
        # Vérifie qu'il n'y a pas de caractères dangereux
        dangerous = re.compile(r"[<>'\";`\\]|--|/\*")
        if dangerous.search(v):
            raise ValueError("Caractères non autorisés dans le mot de passe")
        return v

# ── Réponse après login réussi ────────────────────────────────────────────────
class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    must_change_password: bool
    user: "UserInfo"

# ── Infos utilisateur retournées ──────────────────────────────────────────────
class UserInfo(BaseModel):
    id: str
    nom: str
    prenom: str
    email: str
    role: str

    class Config:
        from_attributes = True

# ── Changement de mot de passe ────────────────────────────────────────────────
class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str

    @field_validator("new_password")
    @classmethod
    def validate_strong_password(cls, v):
        """Validation mot de passe fort — même règles que le frontend"""
        errors = []
        if len(v) < 12:
            errors.append("12 caractères minimum")
        if not re.search(r"[A-Z]", v):
            errors.append("une majuscule minimum")
        if not re.search(r"[a-z]", v):
            errors.append("une minuscule minimum")
        if not re.search(r"[0-9]", v):
            errors.append("un chiffre minimum")
        if not re.search(r"[!@#$%^&*()_+\-=\[\]{};\"\\|,.<>\/?]", v):
            errors.append("un caractère spécial minimum")
        if errors:
            raise ValueError(f"Mot de passe insuffisant : {', '.join(errors)}")
        return v

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v, info):
        if "new_password" in info.data and v != info.data["new_password"]:
            raise ValueError("Les mots de passe ne correspondent pas")
        return v

LoginResponse.model_rebuild()