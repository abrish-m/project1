from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    email = Column(String, unique=True, index=True)

    password = Column(String)

    canvas_hash = Column(String, nullable=True)

    device_id = Column(String, nullable=True)

    role = Column(String, default="user")

    status = Column(String, default="active")

    created_at = Column(DateTime, default=datetime.utcnow)