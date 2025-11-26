"""Custom exceptions for the application"""

from fastapi import HTTPException, status
from typing import Optional, List, Dict, Any


class ResumeOptimizerException(Exception):
    """Base exception for Resume Optimizer"""

    def __init__(self, message: str, detail: Optional[str] = None):
        self.message = message
        self.detail = detail or message
        super().__init__(self.message)


class AuthenticationError(ResumeOptimizerException):
    """Authentication failed"""

    def to_http_exception(self) -> HTTPException:
        return HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=self.detail,
        )


class ResumeNotFoundError(ResumeOptimizerException):
    """Resume not found"""

    def to_http_exception(self) -> HTTPException:
        return HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=self.detail,
        )


class ValidationError(ResumeOptimizerException):
    """Validation failed"""

    def __init__(self, message: str, errors: Optional[List[str]] = None):
        super().__init__(message)
        self.errors = errors or []

    def to_http_exception(self) -> HTTPException:
        return HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"message": self.message, "errors": self.errors},
        )


class ParseError(ResumeOptimizerException):
    """Resume parsing failed"""

    def to_http_exception(self) -> HTTPException:
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=self.detail,
        )


class OptimizationError(ResumeOptimizerException):
    """Optimization pipeline failed"""

    def __init__(
        self,
        message: str,
        stage: Optional[str] = None,
        attempts: int = 0,
        errors: Optional[List[str]] = None,
    ):
        super().__init__(message)
        self.stage = stage
        self.attempts = attempts
        self.errors = errors or []

    def to_http_exception(self) -> HTTPException:
        return HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail={
                "message": self.message,
                "stage": self.stage,
                "attempts": self.attempts,
                "errors": self.errors,
            },
        )


class CompilationError(OptimizationError):
    """LaTeX compilation failed"""

    pass


class DatabaseError(ResumeOptimizerException):
    """Database operation failed"""

    def to_http_exception(self) -> HTTPException:
        return HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error occurred",
        )
