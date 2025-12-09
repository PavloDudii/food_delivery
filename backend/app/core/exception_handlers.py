"""Global exception handlers for the application."""
import logging
from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from pydantic import ValidationError

logger = logging.getLogger(__name__)


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """
    Handle validation errors with detailed logging.

    Args:
        request: The incoming request
        exc: The validation error

    Returns:
        JSON response with error details
    """
    errors = exc.errors()
    logger.warning(
        f"Validation error on {request.method} {request.url.path}",
        extra={
            "errors": errors,
            "body": exc.body if hasattr(exc, "body") else None,
            "client": request.client.host if request.client else None
        }
    )

    # Format errors for better client understanding
    formatted_errors = []
    for error in errors:
        field = " -> ".join(str(loc) for loc in error["loc"])
        formatted_errors.append({
            "field": field,
            "message": error["msg"],
            "type": error["type"]
        })

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "Validation error",
            "errors": formatted_errors
        }
    )


async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    """
    Handle SQLAlchemy database errors.

    Args:
        request: The incoming request
        exc: The database error

    Returns:
        JSON response with error message
    """
    logger.error(
        f"Database error on {request.method} {request.url.path}: {str(exc)}",
        extra={
            "error_type": type(exc).__name__,
            "client": request.client.host if request.client else None
        },
        exc_info=True
    )

    if isinstance(exc, IntegrityError):
        return JSONResponse(
            status_code=status.HTTP_409_CONFLICT,
            content={"detail": "Database integrity error. The resource may already exist."}
        )

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "A database error occurred. Please try again later."}
    )


async def general_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """
    Handle all uncaught exceptions.

    Args:
        request: The incoming request
        exc: The exception

    Returns:
        JSON response with error message
    """
    logger.error(
        f"Unhandled exception on {request.method} {request.url.path}: {str(exc)}",
        extra={
            "error_type": type(exc).__name__,
            "client": request.client.host if request.client else None
        },
        exc_info=True
    )

    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected error occurred. Please try again later."}
    )


async def value_error_handler(request: Request, exc: ValueError) -> JSONResponse:
    """
    Handle ValueError exceptions (business logic errors).

    Args:
        request: The incoming request
        exc: The ValueError

    Returns:
        JSON response with error message
    """
    logger.warning(
        f"Business logic error on {request.method} {request.url.path}: {str(exc)}",
        extra={
            "client": request.client.host if request.client else None
        }
    )

    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"detail": str(exc)}
    )
