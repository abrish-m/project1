from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import engine, Base, get_db
from models import User
from schemas import LoginRequest

app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://localhost:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

@app.get("/")
def root():
    return {"message": "DBAS Backend Running"}

@app.post("/login")
def login(user: LoginRequest, db: Session = Depends(get_db)):

    existing = db.query(User).filter(User.email == user.email).first()

    if existing is None:

        new_user = User(
            email=user.email,
            password=user.password,
            canvas_hash=user.canvas_hash
        )

        db.add(new_user)
        db.commit()

        return {
            "message": "First login successful. Device bound."
        }

    if existing.password != user.password:

        return {
            "message": "Invalid Password"
        }

    if existing.canvas_hash != user.canvas_hash:

        return {
            "message": "DENY_ACCESS : Device mismatch"
        }

    return {
        "message": "Login Successful"
    }

@app.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()