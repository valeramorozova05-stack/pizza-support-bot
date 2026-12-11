from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas, auth, bot

router = APIRouter(prefix="/chat", tags=["Чат с ботом"])


@router.post("/session", response_model=schemas.SessionResponse)
async def create_session(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    new_session = models.Session(user_id=current_user.id)
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    return new_session


@router.post("/message", response_model=schemas.ChatExchangeResponse)
async def send_message(
    msg_data: schemas.MessageCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    session = db.query(models.Session).filter(models.Session.id == msg_data.session_id).first()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Сессия не найдена")

    if session.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Нет доступа к этой сессии")

    clean_text = msg_data.text.strip()
    if not clean_text:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Сообщение не может быть пустым")

    user_msg = models.Message(session_id=session.id, sender="user", text=clean_text)
    db.add(user_msg)

    bot_reply_text = bot.get_bot_response(clean_text)
    bot_msg = models.Message(session_id=session.id, sender="bot", text=bot_reply_text)
    db.add(bot_msg)

    db.commit()
    db.refresh(user_msg)
    db.refresh(bot_msg)

    return {"user_message": user_msg, "bot_message": bot_msg}


@router.get("/history/{session_id}", response_model=schemas.HistoryResponse)
async def get_history(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    session = db.query(models.Session).filter(models.Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Сессия не найдена")

    if session.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Нет доступа к этой сессии")

    messages = db.query(models.Message).filter(models.Message.session_id == session_id).all()
    return {"session_id": session_id, "messages": messages}
