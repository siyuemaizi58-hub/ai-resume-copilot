"""Authentication business logic."""
import uuid
from datetime import datetime, timedelta
from typing import Optional

from sqlalchemy.orm import Session

from ..models.models import User, RefreshToken, UserStats
from ..auth.jwt import create_access_token, create_refresh_token, decode_token
from ..utils.security import hash_password, verify_password
from ..config import settings


def register_user(db: Session, username: str, email: str, password: str) -> User:
    """Register a new user. First user matching ADMIN_EMAIL becomes admin."""
    # Check existing
    if db.query(User).filter(User.email == email).first():
        raise ValueError("Email already registered")
    if db.query(User).filter(User.username == username).first():
        raise ValueError("Username already taken")

    # Determine role
    role = "user"
    if settings.ADMIN_EMAIL and email.lower() == settings.ADMIN_EMAIL.lower():
        role = "admin"

    user = User(
        username=username,
        email=email.lower(),
        password_hash=hash_password(password),
        role=role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Create stats row
    stats = UserStats(user_id=user.id)
    db.add(stats)
    db.commit()

    return user


def login_user(db: Session, email: str, password: str) -> dict:
    """Authenticate user and return tokens."""
    user = db.query(User).filter(User.email == email.lower()).first()
    if not user or not verify_password(password, user.password_hash):
        raise ValueError("Invalid email or password")
    if not user.is_active:
        raise ValueError("Account is deactivated")

    # Update last login
    user.last_login_at = datetime.utcnow()
    db.commit()

    # Generate tokens
    access_token = create_access_token(user.id, user.email)
    refresh_token_str = create_refresh_token(user.id)

    # Store refresh token
    refresh_token = RefreshToken(
        user_id=user.id,
        token=refresh_token_str,
        expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )
    db.add(refresh_token)
    db.commit()

    return {
        "access_token": access_token,
        "refresh_token": refresh_token_str,
        "user": user,
    }


def refresh_access_token(db: Session, refresh_token_str: str) -> dict:
    """Issue a new access token using a valid refresh token."""
    # Validate the refresh token JWT
    payload = decode_token(refresh_token_str)
    if not payload or payload.get("type") != "refresh":
        raise ValueError("Invalid refresh token")

    # Check it exists in DB and hasn't been revoked
    stored = db.query(RefreshToken).filter(
        RefreshToken.token == refresh_token_str,
        RefreshToken.expires_at > datetime.utcnow(),
    ).first()
    if not stored:
        raise ValueError("Refresh token expired or revoked")

    user = db.query(User).filter(User.id == stored.user_id, User.is_active == True).first()
    if not user:
        raise ValueError("User not found")

    # Rotate: delete old, issue new
    db.delete(stored)

    new_access = create_access_token(user.id, user.email)
    new_refresh = create_refresh_token(user.id)

    new_token = RefreshToken(
        user_id=user.id,
        token=new_refresh,
        expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )
    db.add(new_token)
    db.commit()

    return {
        "access_token": new_access,
        "refresh_token": new_refresh,
    }


def logout_user(db: Session, refresh_token_str: str) -> None:
    """Revoke a refresh token (logout)."""
    db.query(RefreshToken).filter(RefreshToken.token == refresh_token_str).delete()
    db.commit()


def get_or_create_stats(db: Session, user_id: uuid.UUID) -> UserStats:
    """Get user stats, creating if not exists."""
    stats = db.query(UserStats).filter(UserStats.user_id == user_id).first()
    if not stats:
        stats = UserStats(user_id=user_id)
        db.add(stats)
        db.commit()
        db.refresh(stats)
    return stats


def increment_stat(db: Session, user_id: uuid.UUID, field: str) -> None:
    """Increment a specific stat counter for a user."""
    stats = get_or_create_stats(db, user_id)
    current = getattr(stats, field, 0)
    setattr(stats, field, current + 1)
    stats.total_api_calls += 1
    stats.last_updated = datetime.utcnow()
    db.commit()
