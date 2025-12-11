"""Authentication endpoints."""

import logging
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.core.security import (
    verify_password,
    create_access_token,
    get_password_hash,
)
from app.core.config import settings
from app.schemas.user import UserCreate, UserResponse, Token
from app.repositories.user import UserRepository

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    user_in: UserCreate,
    db: AsyncSession = Depends(get_db),
):
    """Register a new user."""
    logger.info(
        f"Registration attempt for username: {user_in.username}, email: {user_in.email}"
    )
    user_repo = UserRepository(db)

    # Check if user exists
    existing_user = await user_repo.get_by_email(user_in.email)
    if existing_user:
        logger.warning(
            f"Registration failed: Email {user_in.email} already registered"
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    existing_user = await user_repo.get_by_username(user_in.username)
    if existing_user:
        logger.warning(
            f"Registration failed: Username {user_in.username} already taken"
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken",
        )

    # Create user
    user_data = user_in.model_dump(exclude={"password"})
    user_data["hashed_password"] = get_password_hash(user_in.password)

    user = await user_repo.create(user_data)
    await db.commit()

    logger.info(
        f"User registered successfully: {user.username} (ID: {user.id})"
    )
    return user


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db),
):
    """Login and get access token."""
    logger.info(f"Login attempt for username: {form_data.username}")
    user_repo = UserRepository(db)

    # Authenticate user
    user = await user_repo.get_by_username(form_data.username)
    if not user or not verify_password(
        form_data.password, user.hashed_password
    ):
        logger.warning(
            f"Login failed: Invalid credentials for username: {form_data.username}"
        )
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        logger.warning(f"Login failed: User {form_data.username} is inactive")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user"
        )

    # Create access token
    access_token_expires = timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )

    logger.info(f"Login successful for user: {user.username} (ID: {user.id})")
    return {"access_token": access_token, "token_type": "bearer"}
