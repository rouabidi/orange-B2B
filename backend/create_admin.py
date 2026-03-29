from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.offre import Offre  # noqa: F401 — nécessaire pour résoudre les relations
import uuid

db = SessionLocal()

# Vérifier si l'admin existe déjà
existing = db.query(User).filter(User.email == "admin@orangeplatform.tn").first()
if existing:
    print("  Admin existe déjà, aucune action effectuée.")
    db.close()
else:
    admin = User(
        id=uuid.uuid4(),
        nom="Orange",
        prenom="Admin",
        email="admin@orangeplatform.tn",
        hashed_password=hash_password("Admin@2026Secure!"),
        role=UserRole.ADMIN,
        is_active=True,
        must_change_password=False,
    )

    db.add(admin)
    db.commit()
    print("Admin créé !")
    print("Email    : admin@orangeplatform.tn")
    print("Password : Admin@2026Secure!")
    db.close()