"""Auth routes: register, login, refresh, logout, forgot-password."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas.schemas import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    RefreshRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    UserBriefResponse,
)
from ..services.auth_service import (
    register_user,
    login_user,
    refresh_access_token,
    logout_user,
)

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new user account. Returns JWT tokens."""
    try:
        result = register_user(db, req.username, req.email, req.password)
        # Auto-login after register
        return login_user(db, req.email, req.password)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    """Login with email and password. Returns JWT tokens."""
    try:
        result = login_user(db, req.email, req.password)
        return TokenResponse(
            access_token=result["access_token"],
            refresh_token=result["refresh_token"],
            user=UserBriefResponse.model_validate(result["user"]),
        )
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


@router.post("/refresh")
def refresh(req: RefreshRequest, db: Session = Depends(get_db)):
    """Get a new access token using a refresh token."""
    try:
        tokens = refresh_access_token(db, req.refresh_token)
        return tokens
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


@router.post("/logout")
def logout(req: RefreshRequest, db: Session = Depends(get_db)):
    """Logout by revoking the refresh token."""
    try:
        logout_user(db, req.refresh_token)
        return {"message": "Logged out successfully"}
    except Exception:
        # Always succeed — idempotent
        return {"message": "Logged out successfully"}


@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Placeholder for forgot-password flow.
    In production: sends email with reset link.
    """
    return {
        "message": "If the email is registered, a reset link will be sent.",
        "note": "Email reset not yet implemented. Please contact support.",
    }


@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    """
    Placeholder for password reset.
    In production: validates reset token and updates password.
    """
    raise HTTPException(status_code=501, detail="Password reset not yet implemented")
