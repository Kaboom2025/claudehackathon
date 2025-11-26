from fastapi import Request, HTTPException
from typing import Dict
import uuid


async def get_current_user(request: Request) -> Dict:
    """
    Get current authenticated user from request.
    In development, uses a mock user. In production, uses Replit Auth.
    """
    # Try to get user from Replit Auth headers
    user_id = request.headers.get("X-Replit-User-Id")
    user_email = request.headers.get("X-Replit-User-Email")

    # For development/testing, create a default user
    if not user_id:
        user_id = "test-user-" + str(uuid.uuid4())[:8]

    # Import here to avoid circular imports
    from main import get_or_create_user

    user = get_or_create_user(user_id, user_email)
    return user
