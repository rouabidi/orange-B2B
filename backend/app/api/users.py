from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from uuid import UUID
from app.core.database import get_db
from app.core.security import hash_password, verify_token
from app.models.user import User, UserRole
from app.schemas.user_schemas import UserCreate, UserUpdate, UserResponse, UserListResponse
from fastapi import Request

router = APIRouter(prefix="/users", tags=["Users"])


# ── Helper : récupérer l'utilisateur connecté depuis le token ─────────────────
def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    if not token:
        raise HTTPException(status_code=401, detail="Token manquant")
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token invalide ou expiré")
    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Utilisateur introuvable")
    return user


# ── Helper : vérifier que l'utilisateur est admin ────────────────────────────
def require_admin(current_user: User = Depends(get_current_user)) -> User:
    allowed = {UserRole.ADMIN}
    if current_user.role not in allowed:
        raise HTTPException(
            status_code=403,
            detail="Accès réservé aux administrateurs"
        )
    return current_user


# ══ GET /users — Liste tous les utilisateurs ══════════════════════════════════
@router.get("", response_model=UserListResponse)
def list_users(
    search: str = Query(default="", description="Recherche par nom/email"),
    role: str = Query(default="", description="Filtrer par rôle"),
    is_active: str = Query(default="", description="true/false"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, le=200),
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    query = db.query(User)

    # Filtre recherche
    if search:
        like = f"%{search}%"
        query = query.filter(
            or_(
                User.nom.ilike(like),
                User.prenom.ilike(like),
                User.email.ilike(like),
            )
        )

    # Filtre rôle
    if role:
        try:
            query = query.filter(User.role == UserRole(role))
        except ValueError:
            pass

    # Filtre statut
    if is_active == "true":
        query = query.filter(User.is_active == True)
    elif is_active == "false":
        query = query.filter(User.is_active == False)

    total = query.count()
    users = query.order_by(User.created_at.desc()).offset(skip).limit(limit).all()

    return UserListResponse(users=users, total=total)


# ══ POST /users — Créer un utilisateur ═══════════════════════════════════════
@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(
    data: UserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    # Vérifier email unique
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail="Un compte avec cet email existe déjà"
        )

    user = User(
        nom=data.nom,
        prenom=data.prenom,
        email=data.email,
        hashed_password=hash_password(data.password),
        role=data.role,
        direction=data.direction,
        agence=data.agence,
        telephone=data.telephone,
        is_active=True,
        must_change_password=True,   # 1er login → changement obligatoire
        created_by=admin.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


# ══ GET /users/{id} — Détail d'un utilisateur ════════════════════════════════
@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
    return user


# ══ PUT /users/{id} — Modifier un utilisateur ════════════════════════════════
@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: UUID,
    data: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")

    # Empêcher l'admin de se modifier lui-même le rôle
    if str(user.id) == str(admin.id) and data.role is not None:
        raise HTTPException(
            status_code=400,
            detail="Vous ne pouvez pas modifier votre propre rôle"
        )

    # Vérifier unicité email si changé
    if data.email and data.email != user.email:
        existing = db.query(User).filter(User.email == data.email).first()
        if existing:
            raise HTTPException(status_code=409, detail="Email déjà utilisé")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)
    return user


# ══ PATCH /users/{id}/toggle — Activer / Désactiver ══════════════════════════
@router.patch("/{user_id}/toggle", response_model=UserResponse)
def toggle_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")

    if str(user.id) == str(admin.id):
        raise HTTPException(
            status_code=400,
            detail="Vous ne pouvez pas désactiver votre propre compte"
        )

    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return user


# ══ DELETE /users/{id} — Supprimer définitivement ════════════════════════════
@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")

    if str(user.id) == str(admin.id):
        raise HTTPException(
            status_code=400,
            detail="Vous ne pouvez pas supprimer votre propre compte"
        )

    db.delete(user)
    db.commit()