from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import os

# Charger les variables d'environnement
load_dotenv()

# Récupérer l'URL de connexion depuis .env
DATABASE_URL = os.getenv("DATABASE_URL")

# Créer le moteur de connexion SQLAlchemy
# pool_pre_ping=True vérifie que la connexion est vivante avant chaque requête
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# Créer une fabrique de sessions
# autocommit=False → les changements ne sont pas sauvegardés automatiquement
# autoflush=False  → les données ne sont pas envoyées automatiquement à la DB
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Classe de base pour tous tes modèles de tables
Base = declarative_base()

# Fonction qui fournit une session DB à chaque requête API
# yield → donne la session, puis la ferme automatiquement après
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()