from datetime import datetime
from typing import List
from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=4, max_length=100)


class Token(BaseModel):
    access_token: str
    token_type: str


class MessageCreate(BaseModel):
    session_id: int
    text: str = Field(..., min_length=1, max_length=1000)


class MessageResponse(BaseModel):
    id: int
    session_id: int
    sender: str
    text: str
    created_at: datetime

    class Config:
        from_attributes = True


class SessionResponse(BaseModel):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ChatExchangeResponse(BaseModel):
    user_message: MessageResponse
    bot_message: MessageResponse


class HistoryResponse(BaseModel):
    session_id: int
    messages: List[MessageResponse]
