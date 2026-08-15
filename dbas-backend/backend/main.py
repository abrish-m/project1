from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import bcrypt

from database import engine, Base, get_db
from models import User
from schemas import LoginRequest
from config import ADMIN_EMAIL, ADMIN_PASSWORD
from routers.admin import router as admin_router


app = FastAPI()


# ======================================================
# CORS
# ======================================================

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ======================================================
# ADMIN ROUTER
# ======================================================

app.include_router(admin_router)


# ======================================================
# DATABASE
# ======================================================

Base.metadata.create_all(bind=engine)


# ======================================================
# DEFAULT ADMIN
# ======================================================

def create_default_admin():

    db = next(get_db())

    try:

        admin = db.query(User).filter(
            User.email == ADMIN_EMAIL
        ).first()

        if admin is None:

            hashed_password = bcrypt.hashpw(
                ADMIN_PASSWORD.encode("utf-8"),
                bcrypt.gensalt()
            ).decode("utf-8")

            admin = User(
                email=ADMIN_EMAIL,
                password=hashed_password,
                role="admin",
                status="active",
                canvas_hash=None,
                device_id=None,
            )

            db.add(admin)
            db.commit()

            print("Default admin account created.")

        else:

            print("Default admin already exists.")

    finally:

        db.close()


# ======================================================
# STARTUP
# ======================================================

@app.on_event("startup")
def startup():

    create_default_admin()


# ======================================================
# ROOT
# ======================================================

@app.get("/")
def root():

    return {
        "message": "DBAS Backend Running"
    }


# ======================================================
# USER LOGIN
# ======================================================

@app.post("/login")
def login(
    user: LoginRequest,
    db: Session = Depends(get_db)
):

    print("\n========== LOGIN REQUEST ==========")
    print("Email:", user.email)
    print("Canvas Hash:", user.canvas_hash)
    print("Device ID:", repr(user.device_id))
    print("===================================\n")


    # ==================================================
    # FIND USER
    # ==================================================

    existing = db.query(User).filter(
        User.email == user.email
    ).first()


    # ==================================================
    # FIRST LOGIN
    # ==================================================

    if existing is None:

        hashed_password = bcrypt.hashpw(
            user.password.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        new_user = User(
            email=user.email,
            password=hashed_password,
            canvas_hash=user.canvas_hash,
            device_id=user.device_id,
            role="user",
            status="active",
        )

        db.add(new_user)
        db.commit()

        print("First Login -> Device Bound")
        print("Bound Device:", repr(user.device_id))

        return {
            "message": "First login successful. Device bound."
        }


    # ==================================================
    # ACCOUNT STATUS
    # ==================================================

    if existing.status == "disabled":

        print("Access denied -> Account disabled")

        return {
            "message": "Access denied. Your account has been disabled."
        }


    # ==================================================
    # PASSWORD CHECK
    # ==================================================

    password_correct = bcrypt.checkpw(
        user.password.encode("utf-8"),
        existing.password.encode("utf-8")
    )

    if not password_correct:

        print("Invalid Password")

        return {
            "message": "Invalid Password"
        }


    # ==================================================
    # ADMIN CHECK
    # ==================================================
    #
    # Check administrator role BEFORE device check.
    #
    # This ensures that an administrator entering the
    # normal User Login page receives the correct message
    # instead of a misleading device mismatch.
    # ==================================================

    if existing.role == "admin":

        print(
            "Administrator attempted User Login"
        )

        return {
            "message": (
                "This account is an administrator. "
                "Please use the Admin Login."
            )
        }


    # ==================================================
    # DEVICE DEBUG CHECK
    # ==================================================

    print("\n========== DEVICE CHECK ==========")
    print("User:", existing.email)

    print(
        "Stored device:",
        repr(existing.device_id)
    )

    print(
        "Received device:",
        repr(user.device_id)
    )

    print(
        "Stored length:",
        len(existing.device_id)
        if existing.device_id
        else None
    )

    print(
        "Received length:",
        len(user.device_id)
        if user.device_id
        else None
    )

    print(
        "Exact match:",
        existing.device_id == user.device_id
    )

    print("==================================\n")


    # ==================================================
    # DEVICE CHECK
    # ==================================================

    if existing.device_id != user.device_id:

        print("Device Mismatch")

        return {
            "message": "DENY_ACCESS : Device mismatch"
        }


    # ==================================================
    # LOGIN SUCCESS
    # ==================================================

    print("Login Successful")

    return {
        "message": "Login Successful"
    }