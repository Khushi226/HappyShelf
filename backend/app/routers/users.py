from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session
from app.core.db import get_db
from app.core.deps import current_user, staff_user
from app.core.errors import NotFound
from app.models import User
from app.schemas import UserOut

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("", response_model=list[UserOut])
def list_users(role: str | None = Query(None, pattern="^(customer|agent|admin)$"), q: str | None = Query(None, max_length=100),
               limit: int = Query(50, ge=1, le=200), offset: int = Query(0, ge=0),
               db: Session = Depends(get_db), user: User = Depends(staff_user)):
    """Staff-only user directory (no password hashes are ever returned)."""
    stmt = select(User).order_by(User.id)
    if role:
        stmt = stmt.where(User.role == role)
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(User.name.ilike(like), User.email.ilike(like)))
    return db.execute(stmt.limit(limit).offset(offset)).scalars().all()


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: int, db: Session = Depends(get_db), user: User = Depends(current_user)):
    """Staff can read any user; customers can only read themselves (404 otherwise, no existence leak)."""
    target = db.get(User, user_id)
    if not target or (user.role not in ("agent", "admin") and target.id != user.id):
        raise NotFound("User not found")
    return target
