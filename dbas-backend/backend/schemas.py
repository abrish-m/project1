from pydantic import BaseModel


class LoginRequest(BaseModel):
    email: str
    password: str
    canvas_hash: str
    device_id: str


class AdminLoginRequest(BaseModel):
    email: str
    password: str    

class UserResponse(BaseModel):
    id: int
    email: str
    role: str
    status: str
    created_at: str

    class Config:
        from_attributes = True    