import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.routers import auth_router, chat_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler("app.log", encoding="utf-8"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Pizza Support Bot API",
    description="Учебный проект: чат-бот поддержки пиццерии",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.info(f"Запрос: {request.method} {request.url.path}")
    try:
        response = await call_next(request)
        logger.info(f"Ответ: {response.status_code} для {request.method} {request.url.path}")
        return response
    except Exception as e:
        logger.error(f"Ошибка при обработке {request.url.path}: {e}")
        return JSONResponse(status_code=500, content={"detail": "Внутренняя ошибка сервера"})


app.include_router(auth_router.router)
app.include_router(chat_router.router)

app.mount("/", StaticFiles(directory="frontend", html=True), name="frontend")
