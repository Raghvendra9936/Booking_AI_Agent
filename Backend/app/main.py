from fastapi import FastAPI
from app.database import check_conn
from app.routes.chat_route import router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.include_router(router)

origins = [
    "http://localhost:5173",
    "http://localhost:5174", # In case 5173 is busy
    "https://booking-ai-agent-frontend.vercel.app", # Example production URL
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
async def root():
    return {"message": "API is running"}

@app.get("/health")
async def health_check():
    """Simple health check that doesn't depend on database"""
    return {"status": "ok"}

@app.get("/health/db")
async def db_health():
    """Database health check - separate endpoint"""
    connected = await check_conn()
    if connected:
        return {"database":"connected"}
    else:
        return {"database":"not connected"}