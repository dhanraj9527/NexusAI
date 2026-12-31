
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from uuid import UUID

import jwt
from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.security import decode_access_token

from app.database import SessionLocal
from app.security import (
    hash_password,
    verify_password,
    create_access_token
)

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# Request models
class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# User registration
@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(request: RegisterRequest):

    db = SessionLocal()

    try:
        normalized_email = str(request.email).strip().lower()

        # Hash the password before storing it
        hashed_password = hash_password(request.password)

        result = db.execute(
            text("""
                INSERT INTO users (
                    name,
                    email,
                    password_hash
                )
                VALUES (
                    :name,
                    :email,
                    :password_hash
                )
                RETURNING id, name, email, created_at
            """),
            {
                "name": request.name.strip(),
                "email": normalized_email,
                "password_hash": hashed_password
            }
        )

        user = result.mappings().one()
        db.commit()

        return {
            "message": "User registered successfully!",
            "user": {
                "id": str(user["id"]),
                "name": user["name"],
                "email": user["email"],
                "created_at": user["created_at"]
            }
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    finally:
        db.close()


# User login
@router.post("/login")
def login_user(request: LoginRequest):

    db = SessionLocal()

    try:
        normalized_email = str(request.email).strip().lower()

        result = db.execute(
            text("""
                SELECT id, name, email, password_hash
                FROM users
                WHERE email = :email
            """),
            {"email": normalized_email}
        )

        user = result.mappings().first()

        # Use a generic error for invalid credentials
        if not user or not verify_password(
            request.password,
            user["password_hash"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password."
            )

        # Generate JWT for authenticated user
        access_token = create_access_token(str(user["id"]))

        return {
            "message": "Login successful!",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": str(user["id"]),
                "name": user["name"],
                "email": user["email"]
            }
        }

    finally:
        db.close()


# Bearer token authentication
security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """
    Validate JWT and retrieve the authenticated user.
    """

    token = credentials.credentials

    # Decode and validate JWT
    try:
        payload = decode_access_token(token)

        user_id = payload.get("sub")

        if not user_id:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token."
            )

        # Validate user ID format
        user_id = str(UUID(user_id))

    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    db = SessionLocal()

    try:
        result = db.execute(
            text("""
                SELECT id, name, email
                FROM users
                WHERE id = CAST(:user_id AS UUID)
            """),
            {"user_id": user_id}
        )

        user = result.mappings().first()

        if not user:
            raise HTTPException(
                status_code=401,
                detail="User account not found."
            )

        return {
            "id": str(user["id"]),
            "name": user["name"],
            "email": user["email"]
        }

    finally:
        db.close()


# Protected endpoint to test authentication
@router.get("/me")
def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    return {
        "message": "Authenticated successfully!",
        "user": current_user
    }

