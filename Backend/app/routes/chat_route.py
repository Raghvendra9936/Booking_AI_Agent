from contextlib import AsyncContextDecorator
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.agents.booking_agent import run_agent
from app.extractData.extract import login_and_extract
from app.services.role_service import assign_role
from fastapi.responses import StreamingResponse
from app.models.booking_model import UserDetails
from app.getRole.get_role import get_role

class chatRequest(BaseModel):
    message: str
    email: str  # Default to user if not provided
    
class LoginRequest(BaseModel):
    login_url: str
    username: str
    password: str 


router = APIRouter()

@router.post("/chat")
async def chat(req:chatRequest):
    print("#######request is ###########", req.message)
    print("#######role is ###########", req.email)
    headers = {
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Content-Type-Options": "nosniff",
        "X-Accel-Buffering": "no"
    }
    role = await get_role(req.email)
    userrole = role.get("role", "user")

    return StreamingResponse(
        run_agent(req.message, userrole), 
        media_type="text/plain",
        headers=headers
    )
@router.post("/user")
async def user(req:UserDetails):
    print("################# Chat Route ################",req)
    result = await assign_role(req)
    print("############### result ##################", result)
    # output:str = f"email is {result["email"]}, userID : {result["userId"]}, role: {result["role"]}"
    output = "output received"

    print("################## Output ################",output )
    return {"ans":result}


@router.post("/login-and-extract")
def login_extract_api(data: LoginRequest):
    try:
        result = login_and_extract(data)
        return {
            "status": "success",
            "data": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))