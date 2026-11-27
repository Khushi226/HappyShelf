from datetime import timezone

from sqlalchemy import create_engine
from sqlalchemy.dialects.mysql import DATETIME
from sqlalchemy.types import TypeDecorator
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from app.core.config import get_settings


class Base(DeclarativeBase):
    pass


class UTCDateTime(TypeDecorator):
    """Store UTC in MySQL DATETIME and restore its timezone for API responses."""

    impl = DATETIME
    cache_ok = True

    def __init__(self):
        super().__init__(fsp=6)

    def process_bind_param(self, value, dialect):
        return value.astimezone(timezone.utc).replace(tzinfo=None) if value is not None else None

    def process_result_value(self, value, dialect):
        return value.replace(tzinfo=timezone.utc) if value is not None else None


# Read a fresh committed snapshot after acquiring the per-order refund lock.
engine = create_engine(get_settings().mysql_url(), pool_pre_ping=True,
                       pool_recycle=1800, isolation_level="READ COMMITTED")
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
