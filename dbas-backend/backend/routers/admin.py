from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
import bcrypt

from database import get_db
from models import User
from schemas import AdminLoginRequest, UserResponse
from security import create_access_token, verify_token


router = APIRouter()

security = HTTPBearer()


# ======================================================
# REQUIRE ACTIVE ADMIN
# ======================================================

def require_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    token = credentials.credentials

    # --------------------------------------------------
    # VERIFY JWT
    # --------------------------------------------------

    payload = verify_token(token)

    if payload is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    # --------------------------------------------------
    # CHECK ROLE IN TOKEN
    # --------------------------------------------------

    if payload.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Access denied. Admins only."
        )

    # --------------------------------------------------
    # GET ADMIN FROM DATABASE
    # --------------------------------------------------

    email = payload.get("sub")

    if not email:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )

    admin = db.query(User).filter(
        User.email == email
    ).first()

    if admin is None:
        raise HTTPException(
            status_code=401,
            detail="Administrator account not found"
        )

    # --------------------------------------------------
    # CHECK CURRENT ACCOUNT STATUS
    # --------------------------------------------------

    if admin.status == "disabled":
        raise HTTPException(
            status_code=403,
            detail="Administrator account is disabled"
        )

    # --------------------------------------------------
    # CHECK CURRENT DATABASE ROLE
    # --------------------------------------------------

    if admin.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Access denied. You are no longer an administrator."
        )

    return admin


# ======================================================
# ADMIN LOGIN
# ======================================================

@router.post("/admin/login")
def admin_login(
    admin: AdminLoginRequest,
    db: Session = Depends(get_db)
):

    existing = db.query(User).filter(
        User.email == admin.email
    ).first()

    if existing is None:
        return {
            "message": "Admin account not found"
        }

    # --------------------------------------------------
    # CHECK ACCOUNT STATUS
    # --------------------------------------------------

    if existing.status == "disabled":
        return {
            "message": "Account disabled. This administrator account is disabled."
        }

    # --------------------------------------------------
    # CHECK PASSWORD
    # --------------------------------------------------

    if not bcrypt.checkpw(
        admin.password.encode("utf-8"),
        existing.password.encode("utf-8")
    ):
        return {
            "message": "Invalid password"
        }

    # --------------------------------------------------
    # CHECK ADMIN ROLE
    # --------------------------------------------------

    if existing.role != "admin":
        return {
            "message": "Access denied. You are not an administrator."
        }

    # --------------------------------------------------
    # CREATE JWT
    # --------------------------------------------------

    access_token = create_access_token(
        data={
            "sub": existing.email,
            "role": existing.role
        }
    )

    return {
        "message": "Admin login successful",
        "access_token": access_token,
        "token_type": "bearer"
    }


# ======================================================
# VERIFY ADMIN TOKEN
# ======================================================

@router.get("/admin/verify")
def verify_admin(
    admin: User = Depends(require_admin)
):

    return {
        "valid": True,
        "role": "admin",
        "email": admin.email
    }


# ======================================================
# GET ALL USERS
# ======================================================

@router.get(
    "/admin/users",
    response_model=list[UserResponse]
)
def get_all_users(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    users = db.query(User).all()

    return [
        UserResponse(
            id=user.id,
            email=user.email,
            role=user.role,
            status=user.status,
            created_at=user.created_at.strftime(
                "%Y-%m-%d %H:%M:%S"
            )
        )
        for user in users
    ]


# ======================================================
# ENABLE / DISABLE USER
# ======================================================

@router.put("/admin/users/{user_id}/status")
def update_user_status(
    user_id: int,
    status: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    # --------------------------------------------------
    # VALIDATE STATUS
    # --------------------------------------------------

    if status not in ["active", "disabled"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be 'active' or 'disabled'"
        )

    # --------------------------------------------------
    # FIND USER
    # --------------------------------------------------

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # --------------------------------------------------
    # PREVENT ADMIN SELF-DISABLE
    # --------------------------------------------------

    if (
        user.email == admin.email
        and
        user.role == "admin"
        and
        status == "disabled"
    ):
        raise HTTPException(
            status_code=400,
            detail="Administrators cannot disable themselves."
        )

    # --------------------------------------------------
    # UPDATE STATUS
    # --------------------------------------------------

    user.status = status

    db.commit()
    db.refresh(user)

    return {
        "message": "User status updated successfully",
        "user_id": user.id,
        "status": user.status
    }


# ======================================================
# PROMOTE USER TO ADMIN
# ======================================================

@router.put("/admin/users/{user_id}/promote")
def promote_user_to_admin(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    # --------------------------------------------------
    # FIND USER
    # --------------------------------------------------

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # --------------------------------------------------
    # ALREADY ADMIN
    # --------------------------------------------------

    if user.role == "admin":
        return {
            "message": "User is already an administrator",
            "email": user.email
        }

    # --------------------------------------------------
    # PROMOTE
    # --------------------------------------------------

    user.role = "admin"

    db.commit()
    db.refresh(user)

    print(
        "User promoted to admin:",
        user.email
    )

    return {
        "message": "User promoted to admin successfully",
        "email": user.email,
        "role": user.role
    }