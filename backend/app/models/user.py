from sqlalchemy import (
    Column, String, Boolean, Integer, DateTime, Text,
    Enum as SAEnum, ForeignKey
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base
from datetime import datetime
import uuid
import enum


# ══════════════════════════════════════════════════════════════════════════════
#  ÉNUMÉRATIONS MÉTIER — Orange B2B Intelligent Platform
# ══════════════════════════════════════════════════════════════════════════════

class UserRole(str, enum.Enum):
    ADMIN      = "admin"
    DAF        = "daf"
    COMMERCIAL = "commercial"


class FamilleService(str, enum.Enum):
    DATA_MOBILE  = "data_mobile"
    DATA_FIXE    = "data_fixe"
    MICROSOFT    = "microsoft"
    VOIP         = "voip"
    FIREWALL     = "firewall"
    WIFI_MANAGE  = "wifi_manage"
    CLOUD        = "cloud"
    AUTRE        = "autre"


class StatutOffre(str, enum.Enum):
    BROUILLON      = "brouillon"
    EN_SIMULATION  = "en_simulation"
    VALIDEE        = "validee"
    ENVOYEE        = "envoyee"
    SIGNEE         = "signee"
    REFUSEE        = "refusee"
    EXPIREE        = "expiree"


class SecteurClient(str, enum.Enum):
    BANQUE         = "banque"
    MEDICAL        = "medical"
    INDUSTRIE      = "industrie"
    EDUCATION      = "education"
    RETAIL         = "retail"
    TELECOM        = "telecom"
    ADMINISTRATION = "administration"
    AUTRE          = "autre"


# ══════════════════════════════════════════════════════════════════════════════
#  MODÈLE PRINCIPAL — User
# ══════════════════════════════════════════════════════════════════════════════

class User(Base):
    __tablename__ = "users"

    # ── Identifiant unique ────────────────────────────────────────────────
    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False,
    )

    # ── Informations personnelles ─────────────────────────────────────────
    nom       = Column(String(100), nullable=False)
    prenom    = Column(String(100), nullable=False)
    email     = Column(String(254), unique=True, nullable=False, index=True)
    telephone = Column(String(20), nullable=True)

    # ── Organisation Orange ───────────────────────────────────────────────
    direction = Column(String(150), nullable=True)
    agence    = Column(String(150), nullable=True)
    matricule = Column(String(50), unique=True, nullable=True, index=True)

    # ── Rôle & accès ──────────────────────────────────────────────────────
    # values_callable force SQLAlchemy à utiliser les valeurs réelles
    # de l'enum ("admin","daf","commercial") au lieu des noms ("ADMIN","DAF","COMMERCIAL")
    role = Column(
        SAEnum(UserRole, values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=UserRole.ADMIN,
    )
    is_active = Column(Boolean, default=True, nullable=False)

    # CSV des FamilleService autorisées — ex. "data_mobile,microsoft,firewall"
    familles_autorisees = Column(Text, nullable=True)

    # ── Sécurité — authentification ───────────────────────────────────────
    hashed_password      = Column(String(255), nullable=False)
    must_change_password = Column(Boolean, default=True, nullable=False)

    # ── Sécurité — anti-brute force ───────────────────────────────────────
    failed_attempts = Column(Integer, default=0, nullable=False)
    locked_until    = Column(DateTime, nullable=True)

    # ── Sécurité — tokens ─────────────────────────────────────────────────
    refresh_token_hash  = Column(String(255), nullable=True)
    reset_token_hash    = Column(String(255), nullable=True)
    reset_token_expires = Column(DateTime, nullable=True)

    # ── Préférences ───────────────────────────────────────────────────────
    langue              = Column(String(5), default="fr", nullable=False)
    theme               = Column(String(20), default="light", nullable=False)
    notifications_email = Column(Boolean, default=True, nullable=False)

    # ── Traçabilité ───────────────────────────────────────────────────────
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = Column(DateTime, nullable=True)
    created_by = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )

    # ── Relations ─────────────────────────────────────────────────────────
    comptes_crees = relationship(
        "User",
        foreign_keys=[created_by],
        primaryjoin="User.created_by == User.id",
        remote_side="User.id",
        lazy="select",
        uselist=True,
    )

    offres = relationship(
        "Offre",
        foreign_keys="[Offre.commercial_id]",
        back_populates="commercial",
        lazy="select",
    )
    offres_validees = relationship(
        "Offre",
        foreign_keys="[Offre.validateur_id]",
        back_populates="validateur",
        lazy="select",
    )

    # ── Représentation ────────────────────────────────────────────────────
    def __repr__(self) -> str:
        return (
            f"<User id={self.id} email={self.email!r} "
            f"role={self.role.value} active={self.is_active}>"
        )

    # ── Helpers métier ────────────────────────────────────────────────────
    @property
    def full_name(self) -> str:
        return f"{self.prenom} {self.nom}"

    @property
    def is_locked(self) -> bool:
        if self.locked_until is None:
            return False
        return datetime.utcnow() < self.locked_until

    @property
    def can_generate_offre(self) -> bool:
        return self.role in {UserRole.COMMERCIAL, UserRole.ADMIN}

    @property
    def can_validate_offre(self) -> bool:
        return self.role in {UserRole.COMMERCIAL, UserRole.DAF, UserRole.ADMIN}

    @property
    def can_view_marge(self) -> bool:
        return self.role in {UserRole.DAF, UserRole.COMMERCIAL, UserRole.ADMIN}

    def get_familles(self) -> list:
        if not self.familles_autorisees:
            return list(FamilleService)
        return [
            FamilleService(f.strip())
            for f in self.familles_autorisees.split(",")
            if f.strip()
        ]