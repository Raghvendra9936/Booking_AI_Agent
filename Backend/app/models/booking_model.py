from pydantic import BaseModel

class Booking(BaseModel):
    guest_name: str
    room_type:str
    check_in: str
    check_out: str
    status: str

class UserDetails(BaseModel):
    user_id:str
    email:str
   