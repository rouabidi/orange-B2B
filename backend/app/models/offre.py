from sqlalchemy import Column, String, Float, DateTime, Text, Enum as SAEnum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base
from app.models.user import StatutOffre, SecteurClient, FamilleService
from datetime import datetime
import uuid


class Offre(Base):
    __tablename__ = "offres"

    # ── Identifiant ───────────────────────────────────────────────────────
    id        = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    reference = Column(String(50), unique=True, nullable=False, index=True,
                       comment="Ex. OFF-2026-00042")

    # ── Client ────────────────────────────────────────────────────────────
    nom_client       = Column(String(200), nullable=False)
    secteur          = Column(SAEnum(SecteurClient), nullable=False)
    nb_sites         = Column(String(10), nullable=True)
    nb_utilisateurs  = Column(String(10), nullable=True)

    # ── Offre ─────────────────────────────────────────────────────────────
    famille     = Column(SAEnum(FamilleService), nullable=False)
    statut      = Column(SAEnum(StatutOffre), default=StatutOffre.BROUILLON, nullable=False)
    description = Column(Text, nullable=True)

    # ── Finances ──────────────────────────────────────────────────────────
    prix_vente  = Column(Float, nullable=True)
    cout_total  = Column(Float, nullable=True)
    marge_brute = Column(Float, nullable=True)   # prix_vente - cout_total
    taux_marge  = Column(Float, nullable=True)   # marge_brute / prix_vente * 100

    # ── Clés étrangères ───────────────────────────────────────────────────
    commercial_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    validateur_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)

    # ── Relations vers User ───────────────────────────────────────────────
    commercial = relationship(
        "User",
        foreign_keys=[commercial_id],
        back_populates="offres",
    )
    validateur = relationship(
        "User",
        foreign_keys=[validateur_id],
        back_populates="offres_validees",
    )

    # ── Traçabilité ───────────────────────────────────────────────────────
    created_at     = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at     = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    date_signature = Column(DateTime, nullable=True)

    def __repr__(self) -> str:
        return (
            f"<Offre ref={self.reference!r} client={self.nom_client!r} "
            f"statut={self.statut.value}>"
        )

    @property
    def marge_calculee(self) -> float | None:
        """Recalcule la marge brute à la volée si les données sont présentes."""
        if self.prix_vente and self.cout_total:
            return round(self.prix_vente - self.cout_total, 2)
        return None

    @property
    def taux_marge_calcule(self) -> float | None:
        """Recalcule le taux de marge (%) à la volée."""
        if self.prix_vente and self.cout_total and self.prix_vente > 0:
            return round((self.prix_vente - self.cout_total) / self.prix_vente * 100, 2)
        return None
