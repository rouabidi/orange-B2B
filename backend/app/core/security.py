from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.core.config import settings

# ── Contexte bcrypt ───────────────────────────────────────────────────────────
# bcrypt avec 12 rounds — lent intentionnellement pour ralentir les attaques
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12)

# ── Fonctions mot de passe ────────────────────────────────────────────────────
def hash_password(password: str) -> str:
    """Transforme le mot de passe en hash bcrypt — irréversible"""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Compare un mot de passe clair avec son hash — retourne True si correct"""
    return pwd_context.verify(plain_password, hashed_password)

# ── Fonctions JWT ─────────────────────────────────────────────────────────────
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Crée un token JWT signé avec la SECRET_KEY
    data : contient l'identifiant de l'utilisateur (sub)
    expires_delta : durée de validité (défaut : 30 min)
    """
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({
        "exp": expire,        # Expiration
        "iat": datetime.utcnow(),  # Date de création
        "type": "access"      # Type de token
    })
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def create_refresh_token(data: dict) -> str:
    """Token longue durée pour renouveler l'access token sans re-login"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def verify_token(token: str) -> Optional[dict]:
    """Vérifie et décode un token JWT — retourne None si invalide ou expiré"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None